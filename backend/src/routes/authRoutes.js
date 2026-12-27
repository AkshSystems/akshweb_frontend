import { Router } from "express";
import { body } from "express-validator";
import * as authController from "../controllers/authController.js";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { authenticateAdmin } from "../middleware/authenticateAdmin.js";
import { verifyRequest } from "../utils/security.js";
import { verifyCsrf } from "../utils/csrf.js";
import { validateRequest } from "../middleware/validateRequest.js";

const router = Router();

const loginRules = [
  body("email").isString().bail().trim().notEmpty().withMessage("email is required").isEmail().isLength({max:254}),
  body("password")
    .isString().bail()
    .notEmpty()
    .withMessage("password is required")
    .isLength({ min: 8, max: 128 }),
  body("otp").optional({values:"falsy"}).isString().matches(/^\d{6}$/),
  validateRequest,
];

router.post("/login", verifyRequest, verifyCsrf, loginRules, asyncHandler(authController.login));
router.post("/logout", asyncHandler(authenticateAdmin), asyncHandler(authController.logout));
router.get(
  "/me",
  asyncHandler(authenticateAdmin),
  authController.me
);

export { router as authRoutes };
