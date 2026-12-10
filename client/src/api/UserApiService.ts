import type { ProjectManagerPayload, UserPayload } from '@shared/types';
import { REACT_APP_CUSTOM_REQUEST_HEADER } from '../utils/globalSettings';

class UserApiService {
  headers: Record<string, string>;
  baseUserUrl: string;

  constructor() {
    this.headers = {
      'Content-Type': 'application/json',
      'x-customrequired-header': REACT_APP_CUSTOM_REQUEST_HEADER,
    };
    this.baseUserUrl = '/api/users/';
  }

  async fetchUsers(): Promise<UserPayload[]> {
    try {
      const res = await fetch(this.baseUserUrl, {
        headers: this.headers,
      });
      console.log(res);
      return await res.json();
    } catch (error) {
      console.error(`fetchUsers error: ${error}`);
      alert('Server not responding.  Please refresh the page.');
    }
    return [];
  }

  async fetchUserById(id: string): Promise<UserPayload | never[]> {
    try {
      const uri = `${this.baseUserUrl}id/${id}`;
      const res = await fetch(uri, {
        headers: this.headers,
      });
      return await res.json();
    } catch (error) {
      console.error(`fetchUsers error: ${error}`);
      alert('Server not responding.  Please refresh the page.');
    }
    return [];
  }

  // Fetch user by email
  async fetchUserByEmail(email: string): Promise<UserPayload[]> {
    try {
      const uri = `${this.baseUserUrl}email/${email}`;
      const res = await fetch(uri, {
        headers: this.headers,
      });
      return await res.json();
    } catch (error) {
      console.error(`fetchUsers error: ${error}`);
      alert('Server not responding.  Please refresh the page.');
    }
    return [];
  }

  async fetchAdmins(): Promise<UserPayload[]> {
    try {
      const route = `${this.baseUserUrl}/admins`;
      const res = await fetch(route, {
        headers: this.headers,
      });
      return await res.json();
    } catch (error) {
      console.error(`fetchAdmins error: ${error}`);
      alert('Server not responding.  Please refresh the page.');
    }
    return [];
  }

  async fetchProjectsManagers(): Promise<ProjectManagerPayload[]> {
    try {
      const route = `${this.baseUserUrl}/projectManagers`;
      const res = await fetch(route, {
        headers: this.headers,
      });
      return await res.json();
    } catch (error) {
      console.error(`fetchProjectsManagers error: ${error}`);
      alert('Server not responding. Please refresh the page.');
    }
    return [];
  }

  // Updates user projects in db
  async updateUserDbProjects(
    userToEdit: Pick<UserPayload, '_id'>,
    projectId: string,
    action: string,
  ): Promise<Response | undefined> {
    // eslint-disable-next-line no-underscore-dangle
    const url = `${this.baseUserUrl}${userToEdit._id}/managedProjects`;
    const requestOptions = {
      method: 'PATCH',
      headers: this.headers,
      body: JSON.stringify({ action, projectId }),
    };

    try {
      return await fetch(url, requestOptions);
    } catch (error) {
      console.log(`update user error: `, error);
      alert('Server not responding.  Please try again.');
    }
    return undefined;
  }

  async updateUserDbIsActive(
    userToEdit: Pick<UserPayload, '_id'>,
    isActive: boolean,
  ): Promise<Response | undefined> {
    const url = `${this.baseUserUrl}${userToEdit._id}`;
    const requestOptions = {
      method: 'PATCH',
      headers: this.headers,
      body: JSON.stringify({ isActive }),
    };

    try {
      return await fetch(url, requestOptions);
    } catch (err) {
      console.error('update is-active error', err);
      alert('server not responding.  Please try again.');
    }
  }

  async updateUserDbEmail(
    userToEdit: Pick<UserPayload, '_id'>,
    email: string,
  ): Promise<Response | undefined> {
    const url = `${this.baseUserUrl}${userToEdit._id}`;
    const lowercaseEmail = email.toLowerCase();
    const requestOptions = {
      method: 'PATCH',
      headers: this.headers,
      body: JSON.stringify({ lowercaseEmail }),
    };

    try {
      return await fetch(url, requestOptions);
    } catch (err) {
      console.error('update use email error', err);
      alert('server not responding.  Please try again.');
    }
  }

  // Update user's access level (admin/user)
  async updateUserAccessLevel(
    userToEdit: Pick<UserPayload, '_id'>,
    accessLevel: string,
  ): Promise<Response | undefined> {
    const url = `${this.baseUserUrl}${userToEdit._id}`;
    const requestOptions = {
      method: 'PATCH',
      headers: this.headers,
      body: JSON.stringify({ accessLevel }),
    };

    try {
      return await fetch(url, requestOptions);
    } catch (err) {
      console.error('update access level error', err);
      alert('server not responding.  Please try again.');
    }
  }

  async bulkUpdateManagedProjects(bulkOps: unknown[]): Promise<unknown> {
    const url = `${this.baseUserUrl}bulk-updates`;
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: this.headers,
        body: JSON.stringify({ bulkOps }),
      });
      return await res.json();
    } catch (error) {
      console.error(`bulkUpdateManagedProjects error: ${error}`);
      alert('Server not responding.  Please try again.');
    }
  }
}

export default UserApiService;
