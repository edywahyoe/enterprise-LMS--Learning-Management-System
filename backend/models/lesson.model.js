module.exports = (sequelize, DataTypes) => {
    return sequelize.define('Lesson', {
        title: { type: DataTypes.STRING, allowNull: false },
        content_text: { type: DataTypes.TEXT, allowNull: true },
        video_url: { type: DataTypes.STRING, allowNull: true },
        order_index: { type: DataTypes.INTEGER, allowNull: false }
    });
};
