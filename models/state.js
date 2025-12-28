'use strict';

module.exports = (sequelize, DataTypes) => {
  const State = sequelize.define('State', {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    state_name: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    state_code: {
      type: DataTypes.STRING(10),
      allowNull: false,
      unique: true
    }
  }, {
    tableName: 'states',
    timestamps: true,        // adds created_at & updated_at
    underscored: true,       // snake_case columns
    paranoid: true,          // soft delete enabled
    deletedAt: 'deleted_at'  // custom deleted column
  });

  // Associations
  State.associate = function (models) {

    // One State has many Cities
    // State.hasMany(models.City, {
    //   foreignKey: 'state_id',
    //   as: 'cities'
    // });

  };

  return State;
};
