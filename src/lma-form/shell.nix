{ pkgs ? import <nixpkgs> {} }:
pkgs.mkShell {
  buildInputs = [
    pkgs.pnpm
    pkgs.nodejs_24
  ];
  FORM_BACKEND_URL="http://127.0.0.1:3004/frontend/survey";
  I18N_BACKEND_URL="http://127.0.0.1:8000/frontend/translations";
  SIMULATION_LOAD_URL="http://127.0.0.1:8000/lesmevesajudes/simulation";
  SIMULATION_CALCULATE_URL="http://127.0.0.1:8000/lesmevesajudes/simulation";
  SIMULATION_RESULTS_URL="http://127.0.0.1:8000/ca/resultats/simulation/";
  FORM_PATRIMONY_VALUES_URL="http://127.0.0.1:8000/frontend/wealth/ca/";
}
