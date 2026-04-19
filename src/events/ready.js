const { ActivityType } = require('discord.js');

module.exports = {
    name: 'ready',
    once: true,
    execute(client) {
        console.log(`✅ Bot ${client.user.tag} online e pronto!`);
        console.log('Servidores suspeitos monitorando... Canais /detec ready.');
        
        client.user.setPresence({
            activities: [{
                name: 'Suspeitos | /detec',
                type: ActivityType.Watching
            }],
            status: 'online'
        });
    }
};

