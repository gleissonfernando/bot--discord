const callSystem = require('../systems/callSystem');

module.exports = {
    name: 'voiceStateUpdate',
    execute(oldState, newState, client) {
        callSystem.checkAutoDelete(oldState, newState);
    },
};
