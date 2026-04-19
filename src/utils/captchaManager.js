const codes = new Map();

function generateCode() {
    return Math.floor(100000 + Math.random() * 900000).toString();
}

function create(userId) {
    const code = generateCode();
    codes.set(userId, {
        code,
        expires: Date.now() + 120000 // 2min
    });
    return code;
}

function verify(userId, input) {
    const data = codes.get(userId);
    if (!data) return false;
    if (Date.now() > data.expires) {
        codes.delete(userId);
        return 'expired';
    }
    if (data.code === input) {
        codes.delete(userId);
        return true;
    }
    return false;
}

module.exports = { create, verify };
