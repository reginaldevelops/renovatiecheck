"use client";

import {
  createContext,
  useContext,
  useMemo,
  useReducer,
  type ReactNode,
} from "react";
import { defaultConfig } from "@/lib/configurator/defaults";
import { normalizeConfig } from "@/lib/configurator/normalize";
import { calculateTotal } from "@/lib/configurator/pricing";
import type {
  BadkamerConfig,
  BadkamerGrootte,
  ConfigOnderdeelKey,
  NatteCelOpstelling,
  OnderdelenConfig,
  PriceBreakdown,
} from "@/lib/configurator/types";

type Action =
  | { type: "SET_GROOTTE"; grootte: BadkamerGrootte }
  | { type: "SET_OPSTELLING"; opstelling: NatteCelOpstelling }
  | { type: "SET_ACTIVE"; key: ConfigOnderdeelKey | null }
  | { type: "SET_CAMERA_OVERVIEW"; value: boolean }
  | {
      type: "PATCH_ONDERDEEL";
      key: ConfigOnderdeelKey;
      patch: Partial<OnderdelenConfig[ConfigOnderdeelKey]>;
    }
  | { type: "RESET" };

interface State {
  config: BadkamerConfig;
  activeOnderdeel: ConfigOnderdeelKey | null;
  cameraOverview: boolean;
  step: "grootte" | "ontwerp";
}

interface ConfiguratorContextValue {
  config: BadkamerConfig;
  activeOnderdeel: ConfigOnderdeelKey | null;
  cameraOverview: boolean;
  step: "grootte" | "ontwerp";
  price: PriceBreakdown;
  setGrootte: (grootte: BadkamerGrootte) => void;
  setOpstelling: (opstelling: NatteCelOpstelling) => void;
  startOntwerp: () => void;
  setActiveOnderdeel: (key: ConfigOnderdeelKey | null) => void;
  setCameraOverview: (value: boolean) => void;
  patchOnderdeel: <K extends ConfigOnderdeelKey>(
    key: K,
    patch: Partial<OnderdelenConfig[K]>,
  ) => void;
  reset: () => void;
}

const ConfiguratorContext = createContext<ConfiguratorContextValue | null>(
  null,
);

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "SET_GROOTTE": {
      const next = normalizeConfig({
        ...state.config,
        badkamerGrootte: action.grootte,
      });
      let active =
        state.step === "grootte" ? null : state.activeOnderdeel;
      if (active === "douche" && !next.onderdelen.douche.aanwezig) active = null;
      if (active === "bad" && !next.onderdelen.bad.aanwezig) active = null;
      return {
        ...state,
        config: next,
        step: "ontwerp",
        activeOnderdeel: active,
        cameraOverview: true,
      };
    }
    case "SET_OPSTELLING": {
      const next = normalizeConfig({
        ...state.config,
        opstelling: action.opstelling,
      });
      let active = state.activeOnderdeel;
      if (active === "douche" && !next.onderdelen.douche.aanwezig) active = null;
      if (active === "bad" && !next.onderdelen.bad.aanwezig) active = null;
      return {
        ...state,
        config: next,
        activeOnderdeel: active,
        cameraOverview: true,
      };
    }
    case "SET_ACTIVE":
      return {
        ...state,
        activeOnderdeel: action.key,
        cameraOverview: false,
      };
    case "SET_CAMERA_OVERVIEW":
      return { ...state, cameraOverview: action.value };
    case "PATCH_ONDERDEEL":
      return {
        ...state,
        config: normalizeConfig({
          ...state.config,
          onderdelen: {
            ...state.config.onderdelen,
            [action.key]: {
              ...state.config.onderdelen[action.key],
              ...action.patch,
            },
          },
        }),
      };
    case "RESET":
      return {
        config: defaultConfig,
        activeOnderdeel: null,
        cameraOverview: false,
        step: "grootte",
      };
    default:
      return state;
  }
}

export function ConfiguratorProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, {
    config: defaultConfig,
    activeOnderdeel: null,
    cameraOverview: false,
    step: "grootte" as const,
  });

  const price = useMemo(
    () => calculateTotal(state.config),
    [state.config],
  );

  const value = useMemo<ConfiguratorContextValue>(
    () => ({
      config: state.config,
      activeOnderdeel: state.activeOnderdeel,
      cameraOverview: state.cameraOverview,
      step: state.step,
      price,
      setGrootte: (grootte) => dispatch({ type: "SET_GROOTTE", grootte }),
      setOpstelling: (opstelling) =>
        dispatch({ type: "SET_OPSTELLING", opstelling }),
      startOntwerp: () =>
        dispatch({
          type: "SET_GROOTTE",
          grootte: state.config.badkamerGrootte,
        }),
      setActiveOnderdeel: (key) => dispatch({ type: "SET_ACTIVE", key }),
      setCameraOverview: (value) =>
        dispatch({ type: "SET_CAMERA_OVERVIEW", value }),
      patchOnderdeel: (key, patch) =>
        dispatch({ type: "PATCH_ONDERDEEL", key, patch }),
      reset: () => dispatch({ type: "RESET" }),
    }),
    [state, price],
  );

  return (
    <ConfiguratorContext.Provider value={value}>
      {children}
    </ConfiguratorContext.Provider>
  );
}

export function useConfigurator() {
  const ctx = useContext(ConfiguratorContext);
  if (!ctx) {
    throw new Error("useConfigurator must be used within ConfiguratorProvider");
  }
  return ctx;
}
