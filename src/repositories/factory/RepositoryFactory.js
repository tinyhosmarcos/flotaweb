import AuthorizationRepository from '../AuthorizationRepository.js'
import BoletasDashRepository from '../BoletasDashRepository.js'
import BoletasDescargaRepository from '../BoletasDescargaRepository.js'
import CheckListDashRepository from '../CheckListDashRepository.js'
import CheckListRepository from '../CheckListRepository.js'
import DifferentiationsRepository from '../DifferentiationsRepository.js'
import NonComplianceRepository from '../NonComplianceRepository.js'
import ObservationRepository from '../ObservationRepository.js'
import OperationRepository from '../OperationRepository.js'
import ProductRepository from '../ProductRepository.js'
import ShiptmentRepository from '../ShiptmentRepository.js'
import TransporUnitRepository from '../TransporUnitRepository.js'
import ReceiptRepository from '../ReceiptRepository.js'
import CompanyRepository from '../CompanyRepository.js'
import UserRepository from '../UserRepository.js'
import PartyRepository from '../PartyRepository.js'
import TareoRepository from "../TareoRepository";
import ContractRepository from "../ContractRepository";
import RequestRepository from "../RequestRepository";
const repositories = {
    authentication: AuthorizationRepository,
    checklist: CheckListRepository,
    operation: OperationRepository,
    noCompliance: NonComplianceRepository,
    dashboardCheklist: CheckListDashRepository,
    guiaRemision: ShiptmentRepository,
    boletasDescarga: BoletasDescargaRepository,
    differentiation: DifferentiationsRepository,
    dashboardBoletas: BoletasDashRepository,
    transportUnit: TransporUnitRepository,
    observation: ObservationRepository,
    product: ProductRepository,
    receiption: ReceiptRepository,
    company: CompanyRepository,
    user: UserRepository,
    party: PartyRepository,
    tareo: TareoRepository,
    contract: ContractRepository,
    request: RequestRepository
}
export default {
    get: name => repositories[name],
}
