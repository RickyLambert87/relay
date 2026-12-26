"use client";

import { formatDistanceToNow } from "date-fns";
import { CpuIcon } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  EmptyView,
  EntityContainer,
  EntityHeader,
  EntityItem,
  EntityList,
  EntityPagination,
  EntitySearch,
  ErrorView,
  LoadingView,
} from "@/components/entity-components";
import { CredentialType } from "@/generated/prisma";
import { useEntitySearch } from "@/hooks/use-entity-search";
import {
  useRemoveCredential,
  useSuspenseCredentials,
} from "../hooks/use-credentials";
import { useCredentialsParams } from "../hooks/use-credentials-params";

interface CredentialPublicItem {
  id: string;
  name: string;
  type: CredentialType;
  createdAt: Date;
  updatedAt: Date;
}

export const CredentialsSearch = () => {
  const [params, setParams] = useCredentialsParams();
  const { searchValue, onSearchChange } = useEntitySearch({
    params,
    setParams,
  });

  return (
    <EntitySearch
      value={searchValue}
      onChange={onSearchChange}
      placeholder="Filter vault..."
    />
  );
};

export const CredentialsList = () => {
  const credentials = useSuspenseCredentials();

  return (
    <EntityList
      items={credentials.data.items}
      getKey={(credential) => credential.id}
      renderItem={(credential) => <CredentialItem data={credential} />}
      emptyView={<CredentialsEmpty />}
    />
  );
};

export const CredentialsHeader = ({ disabled }: { disabled?: boolean }) => {
  return (
    <EntityHeader
      title="Encrypted Vault"
      description="Write-only AES-256 keys and private Local Mac AI endpoints"
      newButtonHref="/credentials/new"
      newButtonLabel="Store secret"
      disabled={disabled}
    />
  );
};

export const CredentialsPagination = () => {
  const credentials = useSuspenseCredentials();
  const [params, setParams] = useCredentialsParams();

  return (
    <EntityPagination
      disabled={credentials.isFetching}
      totalPages={credentials.data.totalPages}
      page={credentials.data.page}
      onPageChange={(page) => setParams({ ...params, page })}
    />
  );
};

export const CredentialsContainer = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  return (
    <EntityContainer
      header={<CredentialsHeader />}
      search={<CredentialsSearch />}
      pagination={<CredentialsPagination />}
    >
      {children}
    </EntityContainer>
  );
};

export const CredentialsLoading = () => {
  return <LoadingView message="Opening encrypted vault..." />;
};

export const CredentialsError = () => {
  return <ErrorView message="Error loading encrypted vault" />;
};

export const CredentialsEmpty = () => {
  const router = useRouter();

  const handleCreate = () => {
    router.push("/credentials/new");
  };

  return (
    <EmptyView
      onNew={handleCreate}
      message="No secrets stored yet. Add an AI API key or private 127.0.0.1 Ollama endpoint."
    />
  );
};

const credentialLogos: Partial<Record<CredentialType, string>> = {
  [CredentialType.OPENAI]: "/logos/openai.svg",
  [CredentialType.ANTHROPIC]: "/logos/anthropic.svg",
  [CredentialType.GEMINI]: "/logos/gemini.svg",
};

export const CredentialItem = ({ data }: { data: CredentialPublicItem }) => {
  const removeCredential = useRemoveCredential();

  const handleRemove = () => {
    removeCredential.mutate({ id: data.id });
  };

  const logo = credentialLogos[data.type];

  return (
    <EntityItem
      href={`/credentials/${data.id}`}
      title={data.name}
      subtitle={
        <>
          {data.type === CredentialType.LOCAL_AI ? "LOCAL_AI" : data.type}{" "}
          &bull; Updated{" "}
          {formatDistanceToNow(data.updatedAt, { addSuffix: true })}
        </>
      }
      image={
        <div className="flex size-9 items-center justify-center rounded-md border border-[var(--console-umber)] bg-card">
          {logo ? (
            <Image src={logo} alt={data.type} width={18} height={18} />
          ) : (
            <CpuIcon className="size-4 text-[var(--cat-local-ai)]" />
          )}
        </div>
      }
      actions={
        <span className="hidden rounded bg-[var(--cat-local-ai)]/15 px-2.5 py-1 font-mono text-[10.5px] font-bold uppercase tracking-wider text-[var(--cat-local-ai)] sm:inline-flex">
          Write-Only ✓
        </span>
      }
      onRemove={handleRemove}
      isRemoving={removeCredential.isPending}
    />
  );
};
