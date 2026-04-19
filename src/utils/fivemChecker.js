const mockData = {
    '123456789': {  // Example user ID
        'NoPixel PVP': { status: 'LIMPO', cheats: [] },
        'GTA5 PVP': { status: 'BANIDO', cheats: ['ESP', 'Aimbot'] },
        'Competitivo FIVEM': { status: 'LIMPO', cheats: [] },
        // Mock data - simule bans/cheats
    },
    '987654321': {
        'NoPixel PVP': { status: 'SUSPEITO', cheats: ['SpeedHack'] },
    }
};

const FIVEM_SERVERS = [
    { name: 'NoPixel PVP', api: 'mock' },
    { name: 'GTA5 PVP Competitivo', api: 'mock' },
    { name: 'FiveM PVP BR', api: 'mock' },
    { name: 'Legacy PVP', api: 'mock' },
    { name: 'Street PVP', api: 'mock' },
    { name: 'Competitivo FiveM', api: 'mock' },
    { name: 'PVP Arena', api: 'mock' },
    { name: 'Warzone FiveM', api: 'mock' },
    { name: 'Freeroam PVP', api: 'mock' },
    { name: 'Hardcore PVP', api: 'mock' },
    // Todos PVP/competitivos mockados
];

module.exports = {
    async checkUser(userId) {
        // Simula delay API
        await new Promise(r => setTimeout(r, 500));

        const userMockData = mockData[userId] || {};
        const results = FIVEM_SERVERS.map(server => ({
            server: server.name,
            status: userMockData[server.name]?.status || 'LIMPO',
            cheats: userMockData[server.name]?.cheats || []
        }));

        return results;
    }
};

