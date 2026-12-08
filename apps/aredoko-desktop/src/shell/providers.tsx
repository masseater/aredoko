import { RegistryProvider } from "@effect/atom-react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";

/** @hime5 aredoko-desktop.providers.query-client */
const queryClient = new QueryClient();

export const Providers = ({ children }: Readonly<{ children: ReactNode }>): ReactNode => (
  <QueryClientProvider client={queryClient}>
    <RegistryProvider>{children}</RegistryProvider>
  </QueryClientProvider>
);
