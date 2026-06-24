const express = require('express');
const router = express.Router();
const {
    listParamRules,
    getParamRuleById,
    createParamRule,
    updateParamRule,
    deleteParamRule
} = require('../controllers/paramRuleController');

router.get('/', listParamRules);
router.post('/', createParamRule);
router.get('/:id', getParamRuleById);
router.put('/:id', updateParamRule);
router.patch('/:id', updateParamRule);
router.delete('/:id', deleteParamRule);

module.exports = router;
