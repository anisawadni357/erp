const { PARAM_TYPE_OPTIONS } = require('../utils/paramTypes');

function listParamFieldTypes(req, res) {
    return res.json(PARAM_TYPE_OPTIONS);
}

module.exports = { listParamFieldTypes };
