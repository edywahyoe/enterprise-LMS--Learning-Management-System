module.exports = (sequelize, DataTypes) => {
    return sequelize.define('User', {
        name: { type: DataTypes.STRING, allowNull: false },
        email: { type: DataTypes.STRING, allowNull: false, unique: true, validate: { isEmail: true } },
        password_hash: { type: DataTypes.STRING, allowNull: true },
        role: { type: DataTypes.ENUM('STUDENT', 'INSTRUCTOR', 'ADMIN'), defaultValue: 'STUDENT' },
        google_id: { type: DataTypes.STRING, allowNull: true, unique: true },
        avatar: { type: DataTypes.STRING, allowNull: true }
    });
};
