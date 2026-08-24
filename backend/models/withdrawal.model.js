module.exports = (sequelize, DataTypes) => {
    return sequelize.define('WithdrawalRequest', {
        id: { type: DataTypes.STRING, primaryKey: true },
        user_id: { type: DataTypes.INTEGER, allowNull: false },
        amount: { type: DataTypes.DECIMAL(15, 2), allowNull: false },
        status: { type: DataTypes.ENUM('PENDING', 'APPROVED', 'REJECTED'), defaultValue: 'PENDING' },
        admin_notes: { type: DataTypes.TEXT, allowNull: true }
    }, { tableName: 'withdrawal_requests' });
};
