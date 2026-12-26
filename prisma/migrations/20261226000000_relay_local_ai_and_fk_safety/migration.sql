-- Add LOCAL_AI support for private Ollama / LM Studio endpoints on 127.0.0.1
ALTER TYPE "CredentialType" ADD VALUE IF NOT EXISTS 'LOCAL_AI';
ALTER TYPE "NodeType" ADD VALUE IF NOT EXISTS 'LOCAL_AI';

-- Prevent credential deletion from failing when referenced by a Node
ALTER TABLE "Node" DROP CONSTRAINT IF EXISTS "Node_credentialId_fkey";
ALTER TABLE "Node"
  ADD CONSTRAINT "Node_credentialId_fkey"
  FOREIGN KEY ("credentialId") REFERENCES "Credential"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;
