import { createContext, useContext, useState } from 'react';
import type { Dispatch, ReactNode, SetStateAction } from 'react';

interface SearchTextContextValue {
  searchText: string;
  setSearchText: Dispatch<SetStateAction<string>>;
  searchResultType: string;
  setSearchResultType: Dispatch<SetStateAction<string>>;
  userType: string;
  setUserType: Dispatch<SetStateAction<string>>;
  isProjectLead: boolean;
  setIsProjectLead: Dispatch<SetStateAction<boolean>>;
}

const SearchTextContext = createContext<SearchTextContextValue | undefined>(undefined);

export const SearchTextProvider = ({ children }: { children: ReactNode }) => {
  const [searchText, setSearchText] = useState('');
  const [searchResultType, setSearchResultType] = useState('name');
  const [userType, setUserType] = useState('admin');
  const [isProjectLead, setIsProjectLead] = useState(false);

  return (
    <SearchTextContext.Provider
      value={{
        searchText,
        setSearchText,
        searchResultType,
        setSearchResultType,
        userType,
        setUserType,
        isProjectLead,
        setIsProjectLead,
      }}
    >
      {children}
    </SearchTextContext.Provider>
  );
};

export const useSearchText = (): SearchTextContextValue => {
  const context = useContext(SearchTextContext);
  if (!context) {
    throw new Error('useSearchText must be used within SearchTextProvider');
  }
  return context;
};
