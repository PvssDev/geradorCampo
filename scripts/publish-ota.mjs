import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

const rootDir = process.cwd();

function loadDotEnv(filePath) {
  if (!fs.existsSync(filePath)) return {};
  const lines = fs.readFileSync(filePath, "utf8").split(/\r?\n/);
  const out = {};
  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq <= 0) continue;
    const key = line.slice(0, eq).trim();
    let val = line.slice(eq + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    out[key] = val;
  }
  return out;
}

const envFile = loadDotEnv(path.join(rootDir, ".env"));
const env = { ...envFile, ...process.env };

const pkg = JSON.parse(
  fs.readFileSync(path.join(rootDir, "package.json"), "utf8")
);
const version = String(pkg.version || "1.0.0").trim();
const message =
  process.argv.slice(2).join(" ").trim() || `v${version}: atualizacao remota`;

console.log(`==> Publicando OTA v${version} (${message})...`);
const npxCmd = process.platform === "win32" ? "npx.cmd" : "npx";
execSync(
  `${npxCmd} --yes eas-cli update --branch production --message "${message.replace(/"/g, '\\"')}" --non-interactive`,
  {
    stdio: "inherit",
    env: { ...process.env, EAS_SKIP_AUTO_FINGERPRINT: "1" },
  }
);

const apiBase = String(env.EXPO_PUBLIC_API_BASE_URL || "")
  .trim()
  .replace(/\/+$/, "");
if (!apiBase) {
  console.log(
    "Aviso: EXPO_PUBLIC_API_BASE_URL não definido no .env. Push de atualização não disparado."
  );
  process.exit(0);
}

async function dispararPushAtualizacao() {
  let token = String(env.ARPE_ADM_TOKEN || "").trim();
  if (!token) {
    const usuario = String(env.ARPE_ADM_USUARIO || "").trim();
    const senha = String(env.ARPE_ADM_SENHA || "").trim();
    if (!usuario || !senha) {
      console.log(
        "Aviso: defina ARPE_ADM_USUARIO e ARPE_ADM_SENHA no .env (não versionado) para disparar o push automático."
      );
      return;
    }
    const loginRes = await fetch(`${apiBase}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ usuario, senha, client_type: "mobile" }),
    });
    if (!loginRes.ok) {
      throw new Error(`Falha no login ADM (${loginRes.status}) ao notificar OTA.`);
    }
    const loginData = await loginRes.json();
    token = String(loginData.access_token || loginData.accessToken || "");
  }

  const pushRes = await fetch(`${apiBase}/api/sync/notificar-atualizacao`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      versao: version,
      resumo: `Nova versão v${version} disponível. Abra o app com internet para atualizar.`,
    }),
  });
  if (!pushRes.ok) {
    const detail = await pushRes.text();
    throw new Error(
      `Falha ao disparar push OTA (${pushRes.status}): ${detail}`
    );
  }
  const result = await pushRes.json();
  console.log(
    `==> Push OTA v${version} enviado para ${result.tokens_notificados ?? 0} dispositivo(s).`
  );
}

dispararPushAtualizacao().catch((err) => {
  console.error("Erro ao notificar dispositivos:", err.message || err);
  process.exit(1);
});
