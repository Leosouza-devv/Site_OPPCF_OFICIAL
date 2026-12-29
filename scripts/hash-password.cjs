'use strict';

const { hashPassword } = require('../utils/password.cjs');

async function main() {
    if (!process.stdin.isTTY || typeof process.stdin.setRawMode !== 'function') {
        throw new Error('Execute este script em um terminal interativo para ocultar a senha digitada.');
    }
    process.stdout.write('Senha para gerar o hash (entrada oculta): ');
    process.stdin.setRawMode(true);
    process.stdin.resume();
    process.stdin.setEncoding('utf8');
    let password = '';
    const read = new Promise((resolve, reject) => {
        process.stdin.on('data', (chunk) => {
            for (const character of chunk) {
                if (character === '\u0003') return reject(new Error('Operação cancelada.'));
                if (character === '\r' || character === '\n') return resolve();
                if (character === '\u007f' || character === '\b') password = password.slice(0, -1);
                else if (character >= ' ') password += character;
            }
        });
    });
    try {
        await read;
        if (password.length < 8 || password.length > 1024) throw new Error('A senha deve ter entre 8 e 1024 caracteres.');
    } finally {
        process.stdin.setRawMode(false);
        process.stdin.pause();
    }
    const hash = await hashPassword(password);
    password = '';
    process.stdout.write(`\nHash scrypt (copie somente este valor para o SQL):\n${hash}\n`);
}

main().catch((error) => {
    process.stdin.isTTY && process.stdin.setRawMode(false);
    console.error(error.message);
    process.exitCode = 1;
});
