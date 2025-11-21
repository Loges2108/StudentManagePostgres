const { DataTypes } = require("sequelize");
const sequelize = require("../../config/db");  

const City = sequelize.define(
  "City",
  {
    id: {
      type: DataTypes.STRING,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    state: {
      type: DataTypes.STRING,
      allowNull: false,
    },
  },
  {
    tableName: "cities",
    timestamps: false, 
  }
);

module.exports = City;
