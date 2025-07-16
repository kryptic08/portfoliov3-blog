import { GraphQLClient } from 'graphql-request';

// Use the environment variable with the correct endpoint
const hygraphApiEndpoint = process.env.HYGRAPH_API_ENDPOINT || 'https://us-west-2.cdn.hygraph.com/content/cm7m0g1cp01uo06uxsh2phl59/master';

export const hygraph = new GraphQLClient(hygraphApiEndpoint, {
  headers: {
    // Add auth token if you have one
    ...(process.env.HYGRAPH_AUTH_TOKEN && 
        process.env.HYGRAPH_AUTH_TOKEN !== 'your_auth_token_if_needed' && {
          Authorization: `Bearer ${process.env.HYGRAPH_AUTH_TOKEN}`
        })
  },
});
