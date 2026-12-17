## Build: nix build --impure --no-link -L -f vm-test.nix
let
  repo = "/ABS/PATH/TO/REPO"; # Absolute path of the flake repo.
  flake = builtins.getFlake "git+file://${repo}";
  pkgs = import flake.inputs.nixpkgs { system = "x86_64-linux"; };
in
pkgs.testers.runNixOSTest {
  name = "vm-test";
  node.specialArgs = { }; # Extra module args, e.g. `username = "alice";`.

  nodes.server = {
    imports = [ ]; # Module under test, e.g. `(repo + "/nixos/modules/foo.nix")`.
    services.nginx = {
      enable = true;
      virtualHosts.default.locations."/".return = "200 ok";
    };
    networking.firewall.allowedTCPPorts = [ 80 ];
  };
  nodes.client = { }; # Optional second machine; nodes reach each other by name.

  testScript = ''
    start_all()
    server.wait_for_unit("nginx.service")
    client.wait_for_unit("multi-user.target")
    client.wait_until_succeeds("curl -fsS http://server/", timeout=30)
    client.fail("curl -fsS --max-time 3 http://server:81/")
    status, out = server.execute("systemctl is-active nginx 2>&1")
    print("RESULT", status, out)
    assert status == 0, out
  '';
}
