import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { calculatePersonalProfile } from '@fengshui/shared';
import type { PersonalProfile, PersonInput } from '@fengshui/shared';
import { api, type SavedProfile } from '../api';

interface ProfileContextValue {
  person: PersonInput;
  profile: PersonalProfile;
  savedProfiles: SavedProfile[];
  dbMode: string;
  setPerson: (p: PersonInput) => void;
  saveCurrentProfile: (note?: string) => Promise<void>;
  selectSavedProfile: (sp: SavedProfile) => void;
  removeSavedProfile: (id: number) => Promise<void>;
  refreshProfiles: () => Promise<void>;
}

const DEFAULT_PERSON: PersonInput = {
  name: '林先生',
  gender: 'male',
  birthDate: '1984-05-18',
  birthHour: 9,
  birthMinute: 30,
};

const STORAGE_KEY = 'fengshui_active_person_v1';

const ProfileContext = createContext<ProfileContextValue | null>(null);

export const ProfileProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [person, setPersonState] = useState<PersonInput>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw) as PersonInput;
    } catch {
      // ignore
    }
    return DEFAULT_PERSON;
  });

  const [savedProfiles, setSavedProfiles] = useState<SavedProfile[]>([]);
  const [dbMode, setDbMode] = useState<string>('loading');

  const profile = React.useMemo(() => {
    try {
      return calculatePersonalProfile(person);
    } catch {
      return calculatePersonalProfile(DEFAULT_PERSON);
    }
  }, [person]);

  const setPerson = useCallback((next: PersonInput) => {
    setPersonState(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  }, []);

  const refreshProfiles = useCallback(async () => {
    try {
      const res = await api.listProfiles();
      setSavedProfiles(res.profiles);
      setDbMode(res.dbMode);
    } catch {
      setDbMode('offline');
    }
  }, []);

  useEffect(() => {
    refreshProfiles();
  }, [refreshProfiles]);

  const saveCurrentProfile = useCallback(
    async (note = '') => {
      await api.createProfile({
        name: person.name?.trim() || '未命名命主',
        gender: person.gender,
        birthDate: person.birthDate,
        birthHour: person.birthHour,
        birthMinute: person.birthMinute ?? 0,
        note,
        isDefault: false,
      });
      await refreshProfiles();
    },
    [person, refreshProfiles],
  );

  const selectSavedProfile = useCallback(
    (sp: SavedProfile) => {
      setPerson({
        name: sp.name,
        gender: sp.gender,
        birthDate: sp.birthDate,
        birthHour: sp.birthHour,
        birthMinute: sp.birthMinute,
      });
    },
    [setPerson],
  );

  const removeSavedProfile = useCallback(
    async (id: number) => {
      await api.deleteProfile(id);
      await refreshProfiles();
    },
    [refreshProfiles],
  );

  return (
    <ProfileContext.Provider
      value={{
        person,
        profile,
        savedProfiles,
        dbMode,
        setPerson,
        saveCurrentProfile,
        selectSavedProfile,
        removeSavedProfile,
        refreshProfiles,
      }}
    >
      {children}
    </ProfileContext.Provider>
  );
};

export function useProfile() {
  const ctx = useContext(ProfileContext);
  if (!ctx) throw new Error('useProfile must be used inside ProfileProvider');
  return ctx;
}
