import "dotenv/config";
import app from "./app.js";

const PORT = Number(process.env.PORT || 3000);

app.listen(PORT, "127.0.0.1", () => {
  console.log("======================================");
  console.log(" RePhone Backend API");
  console.log("======================================");
  console.log(`Server: http://localhost:${PORT}`);
  console.log(`Health: http://localhost:${PORT}/health`);
  console.log(`Products: http://localhost:${PORT}/api/products`);
  console.log(`Database: ${process.env.DYNAMODB_ENDPOINT || "AWS DynamoDB"}`);
  console.log("======================================");
});
