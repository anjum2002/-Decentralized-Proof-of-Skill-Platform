import UserReputation from "../models/UserReputation.js";
import { isDatabaseConnected } from "../config/database.js";
import { listReputationLocal } from "../store/localStore.js";

export async function listReputation(_request, response) {
  const users = isDatabaseConnected()
    ? await UserReputation.find().sort({ reputation: -1 }).limit(50)
    : await listReputationLocal(50);

  response.json({ users });
}
