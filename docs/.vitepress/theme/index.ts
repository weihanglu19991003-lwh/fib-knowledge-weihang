import ResolutionPlate from './components/ResolutionPlate.vue'
import StudyStart from './components/StudyStart.vue'
import EnergyCompetition from "./components/EnergyCompetition.vue"
import EnergyBand from "./components/EnergyBand.vue"
import OpticsPlate from "./components/OpticsPlate.vue"
import ProbeLab from "./components/ProbeLab.vue"
import MillingMechanism from './components/MillingMechanism.vue'
import BeamMechanism from './components/BeamMechanism.vue'
import DetectorMechanism from './components/DetectorMechanism.vue'
import DetectorExplorer from './components/DetectorExplorer.vue'
import QuickReference from './components/operation/QuickReference.vue'
import OperationScope from './components/operation/OperationScope.vue'
import CurrentOperation from './components/operation/CurrentOperation.vue'
import { createOperation, operationKey } from './lib/context'
import StageBudget from './components/operation/StageBudget.vue'
import FocusLab from './components/operation/FocusLab.vue'
import CrossSectionLab from './components/operation/CrossSectionLab.vue'
import TemSteps from './components/operation/TemSteps.vue'
import DefaultTheme from 'vitepress/theme'
import type { Theme } from 'vitepress'
import SciencePlate from './components/SciencePlate.vue'
import ScienceLab from './components/ScienceLab.vue'
import ExposureLab from './components/operation/ExposureLab.vue'
import HeatLab from './components/operation/HeatLab.vue'
import MaterialLab from './components/operation/MaterialLab.vue'
import WallLab from './components/operation/WallLab.vue'
import Notebook from './components/operation/Notebook.vue'
import CalibrationLab from './components/operation/CalibrationLab.vue'
import InterfaceLab from './components/operation/InterfaceLab.vue'
import PathLab from './components/operation/PathLab.vue'
import SpecimenLab from './components/operation/SpecimenLab.vue'
import PitchLab from './components/operation/PitchLab.vue'
import ProjectionLab from './components/operation/ProjectionLab.vue'
import './style.css'
import './operations.css'
export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.provide(operationKey, createOperation())
    for (const [name, component] of Object.entries({
      ResolutionPlate,
      StudyStart,
      EnergyCompetition,
      EnergyBand,
      OpticsPlate,
      ProbeLab,
      DetectorExplorer,
      DetectorMechanism,
      BeamMechanism,
      MillingMechanism,
      StageBudget,
      QuickReference,
      CurrentOperation,
      OperationScope,
      TemSteps,
      FocusLab,
      CrossSectionLab,
      ExposureLab,
      HeatLab,
      MaterialLab,
      WallLab,
      Notebook,
      CalibrationLab,
      InterfaceLab,
      PathLab,
      SpecimenLab,
      PitchLab,
      ProjectionLab,
    }))
      app.component(name, component)
    app.component('ScienceLab', ScienceLab)
    app.component('SciencePlate', SciencePlate)
  },
} satisfies Theme
