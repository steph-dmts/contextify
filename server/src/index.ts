import { createApp } from "./app";
import { pool } from "./db/pool";
import { config } from "./config";

const app = createApp(pool);

app.listen(config.PORT, () => {
  console.log(`Server running on http://localhost:${config.PORT}`);
});
