import { ApolloClient, InMemoryCache, HttpLink } from "@apollo/client";

export const client = new ApolloClient({
  link: new HttpLink({ uri: "https://api.goldsky.com/api/public/project_cmr13n1yva85401ts7mu74i0z/subgraphs/indexer/1.0.1/gn" }),
  cache: new InMemoryCache(),
});
