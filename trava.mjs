// anima-2d-simples, do criador FlashJGM. Abre o cofre.bin com a senha.
// Uso: node trava.mjs "<senha>" "<pasta nova>"
import { createDecipheriv, scryptSync } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gunzipSync } from 'node:zlib';

const [senha = '', pasta = ''] = process.argv.slice(2);
const sai = (cod, msg) => { console.log(msg); process.exit(cod); };

// cofre.bin = sal (16) + iv (12) + selo (16) + conteúdo criptografado
const cofre = readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'cofre.bin'));
let arquivos;
try {
  const chave = scryptSync(senha.trim(), cofre.subarray(0, 16), 32, { N: 2 ** 16, r: 8, p: 1, maxmem: 2 ** 27 });
  const d = createDecipheriv('aes-256-gcm', chave, cofre.subarray(16, 28)).setAuthTag(cofre.subarray(28, 44));
  arquivos = JSON.parse(gunzipSync(Buffer.concat([d.update(cofre.subarray(44)), d.final()])));
} catch {
  sai(1, 'BLOQUEADO: senha vazia ou errada. Nada foi aberto.\nPeça a senha ao criador, FlashJGM: https://www.instagram.com/flashjgm/');
}

if (!pasta) sai(1, 'Senha certa. Falta dizer a pasta: node trava.mjs "<senha>" "<pasta nova>"');
const destino = resolve(pasta);
if (existsSync(destino)) sai(1, `JÁ EXISTE: ${destino}\nNão mexi em nada. Se a skill já foi aberta ali, leia o GUIA.md dela; senão, escolha outra pasta.`);
for (const [nome, b64] of Object.entries(arquivos)) {
  const f = join(destino, nome);
  mkdirSync(dirname(f), { recursive: true });
  writeFileSync(f, Buffer.from(b64, 'base64'));
}
sai(0, `ABERTO em ${destino}\nLeia agora: ${join(destino, 'GUIA.md')}`);
