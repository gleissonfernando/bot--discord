const jsonManager = require('./jsonManager');

const SUSPECT_SERVERS = [
    'Magnatas HQ',
    'Suspect Server 1',
    'Suspect Server 2',
    // Adicione mais nomes de servidores suspeitos aqui
];

module.exports = {
    isCurrentServerSuspect(guildName) {
        return SUSPECT_SERVERS.some(name => guildName.includes(name));
    },
    getSuspectData(guildId, userId) {
        return jsonManager.get('suspects.json', guildId)[userId] || { detections: 0, servers: [], lastDetection: null };
    },
    updateDetection(guildId, userId, guildName) {
        const data = jsonManager.get('suspects.json', guildId);
        if (!data[userId]) {
            data[userId] = { detections: 0, servers: [], lastDetection: null };
        }
        data[userId].detections += 1;
        data[userId].lastDetection = new Date().toISOString();
        if (!data[userId].servers.includes(guildName)) {
            data[userId].servers.push(guildName);
        }
        jsonManager.set('suspects.json', guildId, data);
        return data[userId];
    },
    isSuspicious(userData) {
        return userData.detections >= 3;
    }
};

