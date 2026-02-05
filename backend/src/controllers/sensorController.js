const SensorData = require("../models/SensorData");
const Joi = require("joi");

exports.create = async (req, res) => {
  const schema = Joi.object({
    waterLevel: Joi.number().required(),
    soilMoisture: Joi.number().required(),
    soilPH: Joi.number().required(),
    npk: Joi.object({ n: Joi.number(), p: Joi.number(), k: Joi.number() }).required()
  });
  const { error } = schema.validate(req.body);
  if (error) return res.status(400).json({ message: error.details[0].message });

  const doc = new SensorData(req.body);
  await doc.save();
  if (req.app && req.app.get("io")) req.app.get("io").emit("sensor:update", doc);
  res.json(doc);
};

exports.latest = async (req, res) => {
  const limit = parseInt(req.query.limit, 10) || 50;
  const docs = await SensorData.find().sort({ timestamp: -1 }).limit(limit);
  res.json(docs);
};
