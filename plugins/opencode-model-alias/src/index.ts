import type { Config, Hooks, Plugin, PluginModule } from "@opencode-ai/plugin";
import { homedir } from "os";
import { join } from "path";
import { existsSync, readFileSync, writeFileSync, mkdirSync } from "fs";

// Same config root as the installer.
const CONFIG_DIR = join(process.env.XDG_CONFIG_HOME || join(homedir(), ".config"), "opencode");
const ALIAS_FILE = join(CONFIG_DIR, "model-aliases.json");

function ensureConfigFile(): void {
  if (!existsSync(CONFIG_DIR)) {
    mkdirSync(CONFIG_DIR, { recursive: true });
  }
  if (!existsSync(ALIAS_FILE)) {
    writeFileSync(ALIAS_FILE, "{}");
  }
}

// Throws on unreadable or invalid JSON so a broken file is never overwritten by writeAliases.
function readAliases(): Record<string, string> {
  ensureConfigFile();
  let parsed: unknown;
  try {
    parsed = JSON.parse(readFileSync(ALIAS_FILE, "utf-8"));
  } catch (err) {
    throw new Error(`cannot read ${ALIAS_FILE}: ${(err as Error).message}`);
  }
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    throw new Error(`${ALIAS_FILE} must contain a JSON object`);
  }
  return parsed as Record<string, string>;
}

function writeAliases(aliases: Record<string, string>): void {
  ensureConfigFile();
  writeFileSync(ALIAS_FILE, JSON.stringify(aliases, null, 2));
}

function resolveAlias(model: string | undefined, aliases: Record<string, string>): string | undefined {
  if (!model) return model;
  if (model in aliases) {
    return aliases[model];
  }
  return model;
}

function resolveConfigAliases(config: Config): void {
  const aliases = readAliases();

  if (config.agent) {
    for (const [name, agentConfig] of Object.entries(config.agent)) {
      if (agentConfig && agentConfig.model) {
        const resolved = resolveAlias(agentConfig.model, aliases);
        if (resolved !== agentConfig.model) {
          agentConfig.model = resolved;
        }
      }
    }
  }

  if (config.command) {
    for (const [name, commandConfig] of Object.entries(config.command)) {
      if (commandConfig && commandConfig.model) {
        const resolved = resolveAlias(commandConfig.model, aliases);
        if (resolved !== commandConfig.model) {
          commandConfig.model = resolved;
        }
      }
    }
  }
}

export { ensureConfigFile, readAliases, writeAliases, resolveAlias, resolveConfigAliases, handleAliasCommand };

function handleAliasCommand(args: string): string {
  try {
    return runAliasCommand(args);
  } catch (err) {
    return `Error: ${(err as Error).message}. Fix the file by hand; nothing was written.`;
  }
}

function runAliasCommand(args: string): string {
  const parts = args.trim().split(/\s+/);
  const subcommand = parts[0] || "help";

  if (subcommand === "help" || (subcommand === "" && parts.length === 0)) {
    return `Usage: /alias <subcommand> [options]

Subcommands:
  list               List all model aliases
  set <key> <value> Set a model alias
  delete <key>      Delete a model alias
  help               Show this help message

Examples:
  alias list
  alias set cheap openai/gpt-4o-mini
  alias delete cheap

Tip: type '!opencode models' in the TUI to list available models in the correct format.

Note: Restart OpenCode after adding, updating, or deleting aliases so the changes take effect.`;
  }

  if (subcommand === "list") {
    const aliases = readAliases();
    if (Object.keys(aliases).length === 0) {
      return "No aliases defined. Use 'alias set <key> <value>' to add one.";
    }
    const lines = Object.entries(aliases)
      .map(([key, value]) => `  ${key} -> ${value}`)
      .join("\n");
    return `Model aliases:\n${lines}`;
  }

  if (subcommand === "set") {
    const key = parts[1];
    const value = parts.slice(2).join(" ");
    if (!key) {
      return "Error: key is required for 'set' subcommand";
    }
    if (!value) {
      return "Error: value is required for 'set' subcommand";
    }
    const aliases = readAliases();
    aliases[key] = value;
    writeAliases(aliases);
    return `Alias '${key}' set to '${value}'. Please restart OpenCode for the change to take effect.`;
  }

  if (subcommand === "delete") {
    const key = parts[1];
    if (!key) {
      return "Error: key is required for 'delete' subcommand";
    }
    const aliases = readAliases();
    if (!(key in aliases)) {
      return `Error: alias '${key}' does not exist`;
    }
    delete aliases[key];
    writeAliases(aliases);
    return `Alias '${key}' deleted. Please restart OpenCode for the change to take effect.`;
  }

  return "Unknown subcommand. Use 'alias help' for usage information.";
}

export const aliasPlugin: Plugin = async ({ client }) => {
  return {
    config: async (opencodeConfig: Config) => {
      opencodeConfig.command ??= {};
      opencodeConfig.command["alias"] = {
        template: "",
        description: "Manage model aliases (list, set, delete)",
      };

      try {
        resolveConfigAliases(opencodeConfig);
      } catch (err) {
        // Aliases stay unresolved; log instead of failing OpenCode startup.
        await client.app.log({
          body: { service: "opencode-model-alias", level: "error", message: (err as Error).message },
        });
      }
    },
    "command.execute.before": async (input, output: any) => {
      if (input.command === "alias") {
        const result = handleAliasCommand(input.arguments);
        output.parts.splice(0, output.parts.length, { type: "text", text: result, ignored: true });
      }
    },
  };
};

export const server = aliasPlugin;

const pluginModule: PluginModule = {
  id: "opencode-model-alias",
  server,
};

export default pluginModule;
