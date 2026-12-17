const model = require('../models/employeeModel');
exports.list = async (req, res, next) => { try { res.json(await model.findMany(req.query)); } catch (e) { next(e); } };
exports.get = async (req, res, next) => { try { const row = await model.findById(req.params.id); if (!row) return res.status(404).json({ error: 'Employee not found' }); res.json(row); } catch (e) { next(e); } };
exports.create = async (req, res, next) => { try { if (!req.body.name || !req.body.email) return res.status(400).json({ error: 'Name and email are required' }); res.status(201).json(await model.create(req.body)); } catch (e) { res.status(400).json({ error: e.detail || e.message }); } };
exports.update = async (req, res, next) => { try { res.json(await model.update(req.params.id, req.body)); } catch (e) { res.status(400).json({ error: e.message }); } };
exports.remove = async (req, res, next) => { try { await model.remove(req.params.id); res.json({ message: 'Employee deleted' }); } catch (e) { next(e); } };
