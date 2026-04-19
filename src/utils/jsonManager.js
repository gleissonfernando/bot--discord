const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '../../data');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
}

const ensureFileExists = (filename) => {
    const filePath = path.join(DATA_DIR, filename);
    if (!fs.existsSync(filePath)) {
        fs.writeFileSync(filePath, JSON.stringify({}), { encoding: 'utf8' });
    }
    return filePath;
};

module.exports = {
    get: (filename, guildId) => {
        const filePath = ensureFileExists(filename);
        const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
        return data[guildId] || null;
    },
    set: (filename, guildId, value) => {
        const filePath = ensureFileExists(filename);
        const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
        data[guildId] = value;
        fs.writeFileSync(filePath, JSON.stringify(data, null, 4), { encoding: 'utf8' });
    },
    delete: (filename, guildId) => {
        const filePath = ensureFileExists(filename);
        const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
        delete data[guildId];
        fs.writeFileSync(filePath, JSON.stringify(data, null, 4), { encoding: 'utf8' });
    },
    getAll: (filename) => {
        const filePath = ensureFileExists(filename);
        return JSON.parse(fs.readFileSync(filePath, 'utf8'));
    }
};
