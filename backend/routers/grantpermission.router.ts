import express from 'express';
const router = express.Router();
import fs from 'fs';

import async from 'async';
import { google } from 'googleapis';
import fetch from 'node-fetch';
import { hasMinimumRole } from '../../shared/authorizationUtils.ts';
import { ROLES } from '../../shared/roles.ts';
import { authUser } from '../middleware/auth.middleware.ts';

type OAuth2Client = InstanceType<typeof google.auth.OAuth2>;
type TokenCredentials = Parameters<OAuth2Client['setCredentials']>[0];

// The OAuth client settings read from the GOOGLECREDENTIALS env var and credentials.json.
interface GoogleClientCredentials {
  client_secret: string;
  client_id: string;
  redirect_uris: string[];
}

const SCOPES = ['https://www.googleapis.com/auth/drive'];

// placeholder org for testing
const githubOrganization = 'testvrms';

// GET /api/grantpermission/googleDrive
router.post('/googleDrive', async (req, res) => {
  let credentials: GoogleClientCredentials;
  try {
    credentials = JSON.parse(process.env.GOOGLECREDENTIALS as string);
  } catch (err) {
    // Unset or malformed GOOGLECREDENTIALS; an unhandled throw here would stop the API process.
    console.error((err as Error).message);
    return res.sendStatus(500);
  }

  //checks if email and file to change are in req.body
  if (!req.body.email || !req.body.file) {
    return res.sendStatus(400);
  }

  const { client_secret, client_id, redirect_uris } = credentials;

  const oAuth2Client = new google.auth.OAuth2(client_id, client_secret, redirect_uris[1]);
  console.log('AFTERCLIENT');
  // if (err)
  //   return res.status(500).send({
  //     message: "Error loading client secret file:" + err.message,
  //   });

  const tokenObject: TokenCredentials = {
    access_token: process.env.GOOGLE_ACCESS_TOKEN,
    refresh_token: process.env.GOOGLE_REFRESH_TOKEN,
    scope: 'https://www.googleapis.com/auth/drive',
    token_type: 'Bearer',
    // The library types this as a number; the env var is a string and stays one, as before.
    expiry_date: process.env.GOOGLE_EXPIRY_DATE as unknown as number,
  };
  oAuth2Client.setCredentials(tokenObject);

  console.log('AFTR OAUTH');
  // sends google drive grant permission from VRMS to email
  try {
    const result = await grantPermission(oAuth2Client, req.body.email, req.body.file);
    if (result.success) {
      const successObject = { message: 'Success!' };
      return res.status(200).send(successObject);
    } else {
      return res.sendStatus(400);
    }
  } catch (err) {
    console.error((err as Error).message);
    return res.sendStatus(500);
  }
});

// GET /api/grantpermission/gitHub (checks if it can update the db data)

// Route accounts for onboaring admins or regular users
router.post('/gitHub', authUser, async (req, res) => {
  const { teamName, handle } = req.body;
  const userHandle = handle;
  const baseTeamSlug = createSlug(teamName);
  const managerTeamSlug = baseTeamSlug + '-managers';
  const adminTeamSlug = baseTeamSlug + '-admins';

  const teamSlugs = [baseTeamSlug, managerTeamSlug];

  if (hasMinimumRole(req.user, ROLES.ADMIN)) {
    teamSlugs.push(adminTeamSlug);
  }
  function createSlug(string: string) {
    const slug = string.toLowerCase();
    return slug.split(' ').join('-');
  }

  try {
    // Is member of github organization? If not, add to organization
    const userStatus = await checkOrgMembershipStatus(userHandle);
    const orgMembershipStatus = userStatus
      ? userStatus
      : (await inviteToOrg(userHandle)) && 'pending';

    // Add user to github project teams
    console.log({ teamSlugs });
    await Promise.all(
      teamSlugs.map(async (slug) => {
        const result = await addToTeam(userHandle, slug);
        console.log({ slug });
        if (result === 'team not found') {
          throw new Error('team not found');
        }
        if (!result) {
          throw new Error('user not added to one or more teams');
        }
        return;
      }),
    );

    const result: {
      orgMembershipStatus: string | boolean;
      teamMembershipStatus: string;
      publicMembership?: boolean;
      twoFAenabled?: boolean;
    } = {
      orgMembershipStatus,
      teamMembershipStatus: 'pending',
    };

    if (orgMembershipStatus === 'active') {
      // user automatically added to team if active membership in org
      result.teamMembershipStatus = 'active';

      // check if membership is public
      result.publicMembership = await checkPublicMembership(userHandle);

      // check if 2FA is enabled
      result.twoFAenabled = await check2FA(userHandle);
    }

    return res.status(200).send(result);
  } catch (err) {
    console.error((err as Error).message);
    return res.status(400).send({ message: 'Error occurred while processing request' });
  }
});

router.post('/', async (req, res) => {
  fs.readFile('credentials.json', async (err, content) => {
    const credentialsObject = JSON.parse(String(content));
    const { client_secret, client_id, redirect_uris } = credentialsObject.web;
    const oAuth2Client = new google.auth.OAuth2(client_id, client_secret, redirect_uris[1]);

    // sends back error if credentials files cannot be read
    if (err) {
      return res.sendStatus(400);
    }

    let token: TokenCredentials | null | undefined;
    let setToken = false;

    // if the user did not send a refresh/access token with them in the body request
    if (!req.body.token && req.body.code) {
      try {
        const tokenResult = await sendToken(oAuth2Client, req.body.code);
        if (!tokenResult.success) {
          return res.sendStatus(400);
        } else {
          console.log(tokenResult);
          token = tokenResult.token;
          setToken = true;
        }
      } catch (err) {
        console.error((err as Error).message);
        return res.sendStatus(400);
      }
      // if token is already placed into body request
    } else if (req.body.token) {
      token = req.body.token;
    }
    if (token) {
      oAuth2Client.setCredentials(token);
      try {
        // another callback function that returns promises can replace this method
        console.log('TRY');
        const result = await grantPermission(oAuth2Client, req.body.email, req.body.file);
        if (result.success) {
          {
            const successObject: { message: string; token?: TokenCredentials } = {
              message: 'Success!',
            };
            if (setToken) {
              successObject.token = token;
            }
            return res.status(200).send(successObject);
          }
        } else {
          return res.sendStatus(400);
        }
      } catch (err) {
        console.log((err as Error).message);
        return res.sendStatus(400);
      }
    } else {
      // returns a URL for the user to give permission
      return res.status(200).send({ url: sendURL(oAuth2Client) });
    }
  });
});

// If modifying these scopes, delete token.json.

/**
 * Creates an auth URL that lets the user give permission to VRMS.
 * @param oAuth2Client The OAuth2 client needed to generate an auth url.
 */
function sendURL(oAuth2Client: OAuth2Client) {
  const authUrl = oAuth2Client.generateAuthUrl({
    access_type: 'offline',
    scope: SCOPES,
  });
  return authUrl;
}

/**
 * Creates an token object including access token and refresh token that will allow the user to
 * be able to log in without needed to give permission each time
 * @param {oAuth2Client} oAuth2Client The authorization OAuth2 client needed to create a token object.
 * @param {String} code The code string from the auth URL.
 */
function sendToken(oAuth2Client: OAuth2Client, code: string) {
  return new Promise<{ success: true; token?: TokenCredentials | null }>((resolve, reject) => {
    oAuth2Client.getToken(code, (err, token) => {
      if (err)
        reject({
          success: false,
          message: 'Error retrieving access token' + err.message,
        });
      resolve({ success: true, token });
    });
  });
}

/**
 * Gives Google Drive permission to an email address for the file ID
 * @param {google.auth.OAuth2} auth An authorized OAuth2 client.
 * @param {String} email E-mail to receive Google Drive invite
 * @param {String} fileId File ID to give permissions
 * @returns {Promise} Promise with an object that contains the boolean success to determine
 * what to do in the route. Rejection objects also have a message field.
 */
function grantPermission(auth: OAuth2Client, email: string, fileId: string) {
  console.log('GRANT PERMISSIONS');
  var permissions = [
    {
      type: 'user',
      role: 'writer',
      emailAddress: email,
    },
  ];

  return new Promise<{ success: true }>((resolve, reject) => {
    async.eachSeries(permissions, (permission, permissionCallback) => {
      const drive = google.drive({ version: 'v3', auth });
      drive.permissions.create(
        {
          // @ts-expect-error googleapis still accepts the legacy resource alias for requestBody, but its types omit it
          resource: permission,
          fileId: fileId,
          fields: 'id',
          emailMessage: 'Hi there! You are receiving this message from the VRMS team. Enjoy!',
        },
        (err: Error | null, res?: unknown) => {
          if (err) {
            console.log('PROMISE ERROR', err);
            reject({
              success: false,
              message: 'The API returned an error: ' + err.message,
            });
          } else {
            console.log('RES', res);
            permissionCallback();
            resolve({ success: true });
          }
        },
      );
    });
  });
}

/**
 * Checks if user is a public OR private member of the organization.
 * Requires authentication to the organization (currently via a token in env file).
 * @param {str} githubHandle
 */
function checkOrgMembershipStatus(githubHandle: string) {
  return fetch(`https://api.github.com/orgs/${githubOrganization}/memberships/${githubHandle}`, {
    method: 'GET',
    headers: {
      Authorization: `token ${process.env.GITHUB_TOKEN}`,
    },
  })
    .then((res) => {
      if (res.status === 200) return res.json();
      if (res.status === 404) return false;

      return new Error('Unexpected result');
    })
    .then((res) => {
      if (res) {
        return res.state === 'pending' ? 'pending' : 'active';
      } else {
        return false;
      }
    });
}

/**
 * API call returns 200 if successfully invited or if already in organization
 * @param {str} githubHandle
 */
function inviteToOrg(githubHandle: string) {
  return fetch(
    `https://api.github.com/orgs/${githubOrganization}/memberships/${githubHandle}?role=member`,
    {
      method: 'PUT',
      headers: {
        Authorization: `token ${process.env.GITHUB_TOKEN}`,
      },
    },
  ).then((res) => (res.status === 200 ? true : new Error('Unexpected response')));
}

/**
 * @returns "active" or "pending". Returns "active" if already on team OR
 * if already a member of the organization (automatically adds them without
 * sendaingn invitation ). Returns "pending" if membership is pending
 * (collaborator invite is sent).
 * @param {str} githubHandle
 * @param {str} teamSlug
 */
function addToTeam(githubHandle: string, teamSlug: string) {
  return fetch(
    `https://api.github.com/orgs/${githubOrganization}/teams/${teamSlug}/memberships/${githubHandle}`,
    {
      method: 'PUT',
      headers: {
        Authorization: `token ${process.env.GITHUB_TOKEN}`,
      },
    },
  )
    .then((res) => ({
      result: res.json(),
      status: res.status,
    }))
    .then((res) => {
      // result is a Promise, never the parsed body, so this has always been false and a missing
      // team surfaces as a non-200 status instead.
      if ((res.result as unknown as { message?: string }).message === 'Not Found') {
        return 'team not found'; // how can I just throw an error here instead?
      } else {
        console.log(res.status);
        return Boolean(res.status === 200);
      }
    });
}

function check2FA(githubHandle: string) {
  return fetch(
    `https://api.github.com/orgs/${githubOrganization}/members?filter=2fa_disabled`,
  ).then((response) => {
    // fetch resolves to a Response, not the member list, so .length is undefined and this has
    // always returned true.
    const no2FAMembersArr = response as unknown as unknown[];
    if (no2FAMembersArr.length) {
      return !no2FAMembersArr.includes(
        (member: { login: string }) => member.login === githubHandle,
      );
    }

    return true;
  });
}

function checkPublicMembership(githubHandle: string) {
  return fetch(
    `https://api.github.com/orgs/${githubOrganization}/public_members/${githubHandle}`,
  ).then((res) => (res.status === 204 ? true : false));
}

export default router;
