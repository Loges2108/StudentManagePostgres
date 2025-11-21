const City = require("../database/models/City");
const { Op } = require("sequelize");

exports.getStates = async (req, res) => {
    try {
        const states = await City.findAll({
            attributes: [
                [City.sequelize.fn("DISTINCT", City.sequelize.col("state")), "state"]
            ]
        });

        const stateList = states.map(s => s.state);
        res.json(stateList);

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};


exports.getCitiesbyState = async (req, res) => {
    const stateName = req.params.stateName;

    try {
        const cities = await City.findAll({
            where: {
                state: {
                    [Op.iLike]: stateName   
                }
            },
            attributes: ["name"] 
        });

        res.json(cities.map(c => c.name)); // only names

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
