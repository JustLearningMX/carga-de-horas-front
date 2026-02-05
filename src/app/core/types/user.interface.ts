export interface User {
  email: string;
  name: string;
  picture: string;
  givenName: string;
  familyName: string;
}

export interface GoogleCredentialResponse {
  credential: string;
  select_by: string;
  clientId: string;
}

export interface GoogleUser {
  email: string;
  name: string;
  picture: string;
  given_name: string;
  family_name: string;
  sub: string;
  email_verified: boolean;
}
