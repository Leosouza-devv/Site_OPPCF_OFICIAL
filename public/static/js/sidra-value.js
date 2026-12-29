'use strict';

function parseSidraValue(raw) {
    if (raw === null || raw === undefined) return null;
    let value = String(raw).trim().replace(/\s/g, '');
    if (!value || ['...', '-', 'X'].includes(value)) return null;
    if (value.includes(',')) value = value.replace(/\./g, '').replace(',', '.');
    else if (/^-?\d{1,3}(\.\d{3})+$/.test(value)) value = value.replace(/\./g, '');
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
}

if (typeof window !== 'undefined') window.parseSidraValue = parseSidraValue;
if (typeof module !== 'undefined') module.exports = { parseSidraValue };
