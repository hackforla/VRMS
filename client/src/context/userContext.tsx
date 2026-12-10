import { createContext, useState } from 'react';
import type { ReactNode } from 'react';

// Placeholder profile shown on the profile page; it is not backend data.
interface ProfileUser {
  name: string;
  email: string;
  github: string;
  slack: string;
  desiredRoles: string[];
  hackNights: string[];
  availability: string[];
}

type ProfileListCategory = 'desiredRoles' | 'hackNights' | 'availability';

interface ProfileEvent {
  name: string;
  time: string;
  url: string;
}

interface ProfileTeam {
  name: string;
  status: string;
}

export interface UserContextValue {
  user: ProfileUser;
  events: ProfileEvent[];
  teams: ProfileTeam[];
  removeOption: (category: ProfileListCategory, optionToRemove: string) => void;
}

export const UserContext = createContext<UserContextValue | undefined>(undefined);

export const UserProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<ProfileUser>({
    name: 'John Smith',
    email: 'john.smith@test.com',
    github: 'www.github.com/j_smith',
    slack: 'www.slack.com/j_smith',
    desiredRoles: ['UX', 'Front End'],
    hackNights: ['DTLA', 'Westside'],
    availability: ['Mon PM', 'Thurs PM'],
  });

  // eslint-disable-next-line no-unused-vars
  const [events, setEvents] = useState<ProfileEvent[]>([
    {
      name: 'VRMS Team Meeting',
      time: '04/13, 7PM',
      url: '',
    },
  ]);

  // eslint-disable-next-line no-unused-vars
  const [teams, setTeams] = useState<ProfileTeam[]>([
    {
      name: 'VRMS',
      status: 'Active',
    },
    {
      name: 'Where2Vote2018',
      status: 'Inactive',
    },
  ]);

  const removeOption = (category: ProfileListCategory, optionToRemove: string) => {
    const updatedUser = { ...user };
    updatedUser[category] = user[category].filter((option) => option !== optionToRemove);
    setUser(updatedUser);
  };

  return (
    <UserContext.Provider value={{ user, events, teams, removeOption }}>
      {children}
    </UserContext.Provider>
  );
};
