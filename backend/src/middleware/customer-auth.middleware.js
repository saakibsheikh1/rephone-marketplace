import jwt from "jsonwebtoken";

export function requireCustomer(req, res, next) {
  const authorization = req.headers.authorization;

  if (!authorization?.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      message: "Customer login required"
    });
  }

  try {
    const decoded = jwt.verify(
      authorization.slice(7),
      process.env.JWT_SECRET,
      {
        algorithms: ["HS256"],
        issuer: "rephone-api",
        audience: "rephone-customer"
      }
    );

    if (decoded.role !== "customer" || !decoded.sub ||
        decoded.sub !== decoded.email) {
      return res.status(403).json({
        success: false,
        message: "Customer access required"
      });
    }

    req.user = decoded;
    next();
  } catch {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired customer session"
    });
  }
}
