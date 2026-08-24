module.exports = (sequelize, DataTypes) => {
    return sequelize.define('Transaction', {
        id: { type: DataTypes.STRING, primaryKey: true }, // Order ID dari Midtrans
        amount: { type: DataTypes.DECIMAL(12, 2), allowNull: false },
        status: { type: DataTypes.ENUM('PENDING', 'SETTLEMENT', 'EXPIRE', 'CANCEL'), defaultValue: 'PENDING' },
        payment_type: { type: DataTypes.STRING, allowNull: true },
        snap_token: { type: DataTypes.STRING, allowNull: true }
    });
};
