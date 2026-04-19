const { EmbedBuilder } = require('discord.js');

module.exports = {
    suspicionEmbed(member, userData) {
        const embed = new EmbedBuilder()
            .setColor('#ff0000')
            .setTitle('🚨 Usuário Suspeito Detectado')
            .setDescription(`👤 <@${member.id}> (\`${member.id}\`)`)
            .addFields(
                { name: '📊 Detecções', value: `\`${userData.detections}\``, inline: true },
                { name: '📅 Conta criada', value: `<t:${Math.floor(member.user.createdTimestamp / 1000)}:F>`, inline: true },
                { name: '🕵️ Servidores suspeitos', value: userData.servers.join(' | ') || 'Nenhum', inline: false },
                { name: '⏱️ Última detecção', value: new Date(userData.lastDetection).toLocaleString('pt-BR'), inline: true }
            )
            .setThumbnail(member.user.displayAvatarURL())
            .setTimestamp()
            .setFooter({ text: 'Sistema Magnatas Suspicion' });

        return embed;
    }
};

