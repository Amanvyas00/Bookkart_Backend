"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateToken = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
// import {IUSER} from '../models/User'
// export const generateToken = (user:IUSER) : string => {
//     return jwt.sign({userId:user?._id}, process.env.JWT_SECRET as string, {expiresIn:'1d'})
// }
const generateToken = (user) => {
    var _a;
    const payload = { userId: (_a = user === null || user === void 0 ? void 0 : user._id) === null || _a === void 0 ? void 0 : _a.toString() };
    return jsonwebtoken_1.default.sign(payload, process.env.JWT_SECRET, { expiresIn: "1d" });
};
exports.generateToken = generateToken;
