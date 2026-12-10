import type { ManagedByUsersUpdatePayload, ProjectPayload } from '@shared/types';
import { REACT_APP_CUSTOM_REQUEST_HEADER } from '../utils/globalSettings';

class ProjectApiService {
  headers: Record<string, string>;
  baseProjectUrl: string;

  constructor() {
    this.headers = {
      'Content-Type': 'application/json',
      'x-customrequired-header': REACT_APP_CUSTOM_REQUEST_HEADER,
    };
    this.baseProjectUrl = '/api/projects/';
  }

  async fetchProjects(): Promise<ProjectPayload[]> {
    try {
      const res = await fetch(this.baseProjectUrl, {
        headers: this.headers,
      });
      return await res.json();
    } catch (error) {
      console.error(`fetchProjects error: ${error}`);
      alert('Server not responding.  Please refresh the page.');
      return [];
    }
  }

  // Handles the POST request and returns the projects ID.
  async create(projectData: Partial<ProjectPayload>): Promise<string | undefined> {
    const {
      name,
      description,
      //location, this feature is commented out as per the PR #1567
      githubUrl,
      slackUrl,
      googleDriveUrl,
      hflaWebsiteUrl,
      githubIdentifier,
    } = projectData;
    const requestOptions = {
      method: 'POST',
      headers: this.headers,
      body: JSON.stringify({
        name,
        description,
        // location, this feature is commented out as per the PR #1567
        githubUrl,
        slackUrl,
        googleDriveUrl,
        hflaWebsiteUrl,
        githubIdentifier,
        projectStatus: 'Active',
      }),
    };

    console.log('THIS BASEPROJECT URL', this.baseProjectUrl);

    try {
      const proj = await fetch(this.baseProjectUrl, requestOptions);
      const projectDetails = await proj.json();
      return projectDetails._id;
    } catch (error) {
      console.error(`Add project error: `, error);
      alert('Server not responding.  Please try again.');
      return undefined;
    }
  }

  async updateProject(
    projectId: string,
    projectData: Partial<ProjectPayload>,
  ): Promise<ProjectPayload | undefined> {
    // Update database
    const url = `${this.baseProjectUrl}${projectId}`;
    const requestOptions = {
      method: 'PUT',
      headers: this.headers,
      body: JSON.stringify({ ...projectData }),
    };

    try {
      const response = await fetch(url, requestOptions);
      const resJson = await response.json();

      return resJson;
    } catch (error) {
      console.log(`update project error: `, error);
      alert('Server not responding.  Please try again.');
      return undefined;
    }
  }

  // update managedByUsers in Project
  async updateManagedByUsers(
    projectId: string,
    userId: string,
    action: string,
  ): Promise<ManagedByUsersUpdatePayload | undefined> {
    const url = `${this.baseProjectUrl}${projectId}`;
    const requestOptions = {
      method: 'PATCH',
      headers: this.headers,
      body: JSON.stringify({ action, userId }),
    };

    try {
      const response = await fetch(url, requestOptions);
      const resJson = await response.json();
      console.log(resJson);
      return resJson;
    } catch (error) {
      console.log(`update project error: `, error);
      alert('Server not responding.  Please try again.');
      return undefined;
    }
  }

  async fetchPMProjects(projects: string[]): Promise<ProjectPayload[] | undefined> {
    const requestOptions = {
      headers: this.headers,
      method: 'PUT',
      body: JSON.stringify(projects),
    };
    try {
      const res = await fetch(this.baseProjectUrl, requestOptions);
      return await res.json();
    } catch (e) {
      console.error(e);
      return undefined;
    }
  }

  async fetchManagedByUsers(projectId: string): Promise<ProjectPayload | undefined> {
    const url = `${this.baseProjectUrl}${projectId}`;
    try {
      const res = await fetch(url, {
        headers: this.headers,
        method: 'GET',
      });
      return await res.json();
    } catch (error) {
      console.error(`fetchManagedByUsers error: ${error}`);
      alert('Server not responding.  Please refresh the page.');
    }
  }

  async bulkUpdateManagedByUsers(bulkOps: unknown[]): Promise<unknown> {
    const url = `${this.baseProjectUrl}bulk-updates`;
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: this.headers,
        body: JSON.stringify({ bulkOps }),
      });
      return await res.json();
    } catch (error) {
      console.error(`bulkUpdateManagedByUsers error: ${error}`);
      alert('Server not responding.  Please refresh the page.');
    }
  }

  async updateOnboardOffboardVisibility(
    projectId: string,
    onboardOffboardVisible: boolean,
  ): Promise<ProjectPayload | undefined> {
    const url = `${this.baseProjectUrl}${projectId}/visibility`;
    try {
      const res = await fetch(url, {
        method: 'PATCH',
        headers: this.headers,
        body: JSON.stringify({ onboardOffboardVisible }),
      });
      return await res.json();
    } catch (error) {
      console.error(`updateOnboardOffboardVisibility error: ${error}`);
      alert('Server not responding.  Please refresh the page.');
    }
  }
}

export default ProjectApiService;
