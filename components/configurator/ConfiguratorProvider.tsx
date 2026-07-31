"use client";

import {
  createContext,
  useContext,
  useMemo,
  useReducer,
  type ReactNode,
} from "react";
import { defaultConfig } from "@/lib/configurator/defaults";
import { calculateTotal } from "@/lib/configurator/pricing";
import type {
  BadkamerConfig,
  BadkamerGrootte,
  ConfigOnderdeelKey,
  OnderdelenConfig,
  PriceBreakdown,
} from "@/lib/configurator/types";

type Action =
  | { type: "SET_GROOTTE"; grootte: BadkamerGrootte }
  | { type: "SET_ACTIVE"; key: ConfigOnderdeelKey | null }
  | { type: "SET_CAMERA_OVERVIEW"; value: boolean }
  | { type: "PATCH_ONDERDEEL"; key: ConfigOnderdeelKey; patch: Partial<OnderdelenConfig[ConfigOnderdeelKey]> }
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
    case "SET_GROOTTE":
      return {
        ...state,
        config: { ...state.config, badkamerGrootte: action.grootte },
        step: "ontwerp",
        // Stay in overview after size pick so the whole room is visible.
        activeOnderdeel:
          state.step === "grootte" ? null : state.activeOnderdeel,
        cameraOverview: true,
      };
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
        config: {
          ...state.config,
          onderdelen: {
            ...state.config.onderdelen,
            [action.key]: {
              ...state.config.onderdelen[action.key],
              ...action.patch,
            },
          },
        },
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
