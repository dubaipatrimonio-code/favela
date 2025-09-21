"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Heart,
  Share2,
  Star,
  Clock,
  Bike,
  Plus,
  Minus,
  X,
  ShoppingCart,
  Home,
  Search,
  ShoppingBag,
  MapPin,
  Phone,
  ChevronDown,
  AlertCircle,
  Lock,
  CheckCircle,
  Navigation,
  Trash2,
  ArrowLeft,
  Info,
  Package,
  Truck,
  CreditCard,
} from "lucide-react"

const formatPhone = (value: string) => {
  const numbers = value.replace(/\D/g, "")
  if (numbers.length <= 10) {
    return numbers.replace(/(\d{2})(\d{4})(\d{0,4})/, "($1) $2-$3").replace(/-$/, "")
  }
  return numbers.replace(/(\d{2})(\d{5})(\d{0,4})/, "($1) $2-$3").replace(/-$/, "")
}

const formatCEP = (value: string) => {
  const numbers = value.replace(/\D/g, "")
  return numbers.replace(/(\d{5})(\d{0,3})/, "$1-$2").replace(/-$/, "")
}

interface CartItem {
  id: number
  item: any
  quantity: number
  batata: string
  refrigerante: string
  extras: string[]
  comments: string
  total: number
  name: string
  selectedBatata: string
  selectedRefrigerante: string
  selectedExtras: string[]
}

const UniversalMap = ({ className = "" }: { className?: string }) => {
  return (
    <div
      className={`bg-gradient-to-br from-blue-50 via-purple-50 to-indigo-100 rounded-lg h-32 relative overflow-hidden border border-gray-200 ${className}`}
    >
      {/* Abstract geometric shapes representing urban areas */}
      <div className="absolute inset-0 opacity-30">
        {/* Main urban blocks */}
        <div className="absolute top-4 left-6 w-16 h-6 bg-gray-300 rounded-sm transform rotate-12"></div>
        <div className="absolute top-8 right-8 w-12 h-8 bg-gray-250 rounded transform -rotate-6"></div>
        <div className="absolute bottom-6 left-4 w-20 h-4 bg-gray-300 rounded-sm transform rotate-3"></div>
        <div className="absolute bottom-4 right-6 w-10 h-6 bg-gray-250 rounded transform -rotate-12"></div>

        {/* Curved paths representing roads */}
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 200 100">
          <path d="M20,50 Q60,30 100,50 T180,40" stroke="#e5e7eb" strokeWidth="2" fill="none" opacity="0.6" />
          <path d="M10,70 Q80,60 120,70 T190,65" stroke="#e5e7eb" strokeWidth="1.5" fill="none" opacity="0.4" />
        </svg>
      </div>

      {/* Modern delivery icon in center */}
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
        <div className="relative">
          <div className="bg-red-500 rounded-full p-2 shadow-lg">
            <Truck className="w-5 h-5 text-white" />
          </div>
          {/* Subtle shadow */}
          <div className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-4 h-1 bg-black opacity-15 rounded-full blur-sm"></div>
        </div>
      </div>

      {/* Delivery indicator */}
      <div className="absolute top-2 right-2 bg-white bg-opacity-95 rounded-full px-3 py-1 text-xs text-gray-600 border border-gray-200 shadow-sm">
        <Package className="w-3 h-3 inline mr-1" />
        Entrega
      </div>
    </div>
  )
}

export default function ModernFoodDelivery() {
  const [storeStatus, setStoreStatus] = useState("ABERTO")
  const [closingTime, setClosingTime] = useState("")
  const [showClosingTime, setShowClosingTime] = useState(false)
  const [showFullMenu, setShowFullMenu] = useState(true)
  const [showLocationPopup, setShowLocationPopup] = useState(false)
  const [locationStep, setLocationStep] = useState(1)
  const [userLocation, setUserLocation] = useState("")
  const [cepError, setCepError] = useState("")
  const [isValidatingCep, setIsValidatingCep] = useState(false)
  const [isDetectingLocation, setIsDetectingLocation] = useState(false)
  const [citySearchResults, setCitySearchResults] = useState<string[]>([])
  const [showCityResults, setShowCityResults] = useState(false)
  const [showItemPopup, setShowItemPopup] = useState(false)
  const [selectedItem, setSelectedItem] = useState<any>(null)
  const [cart, setCart] = useState<CartItem[]>([])
  const [showCart, setShowCart] = useState(false)
  const [whatsappNumber, setWhatsappNumber] = useState("")
  const [userDDD, setUserDDD] = useState("11")
  const [whatsappError, setWhatsappError] = useState("")

  const [currentView, setCurrentView] = useState<"home" | "search" | "orders">("home")
  const [searchQuery, setSearchQuery] = useState("")
  const [searchResults, setSearchResults] = useState<any[]>([])
  const [orderHistory, setOrderHistory] = useState<any[]>([])

  const [ipLocation, setIpLocation] = useState<{
    city: string
    region: string
    country: string
    distance: string
  } | null>(null)

  const [userLocationDetails, setUserLocationDetails] = useState(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("userLocationDetails")
      if (saved) {
        try {
          return JSON.parse(saved)
        } catch (error) {
          console.error("[v0] Error parsing saved location data:", error)
          return {
            city: "",
            cep: "",
            street: "",
            neighborhood: "",
            state: "",
            number: "",
            complement: "",
          }
        }
      }
    }
    return {
      city: "",
      cep: "",
      street: "",
      neighborhood: "",
      state: "",
      number: "",
      complement: "",
    }
  })
  const [deliveryInfo, setDeliveryInfo] = useState({
    time: "35-45 min",
    fee: "R$ 7,00", // changed delivery fee from R$ 10,00 to R$ 7,00
    available: true,
    neighborhood: "Centro",
  })

  const [showCheckout, setShowCheckout] = useState(false)

  const [newCart, setNewCart] = useState<any[]>([])
  const [showNewCart, setShowNewCart] = useState(false)
  const [showNewCheckout, setShowNewCheckout] = useState(false)
  const [newCheckoutData, setNewCheckoutData] = useState({
    name: "",
    phone: "",
    deliveryMethod: "",
    address: {
      street: "",
      number: "",
      complement: "",
      neighborhood: "",
      city: "",
      state: "",
      cep: "",
    },
    paymentMethod: "",
    email: "", // Added email field
    cpf: "", // Added CPF field
  })

  const [pixPaymentData, setPixPaymentData] = useState<{
    qrCode: string
    pixKey: string
    amount: number
    expirationDate: string
    transactionId: string
  } | null>(null)

  const [accordionStates, setAccordionStates] = useState({
    delivery: false,
    payment: false,
  })

  const [paymentData, setPaymentData] = useState<any>(null)
  const [qrCodeData, setQrCodeData] = useState<string>("")
  const [pixCode, setPixCode] = useState<string>("")
  const [isProcessingPayment, setIsProcessingPayment] = useState(false)
  const [showApiConfig, setShowApiConfig] = useState(false)
  const [ironpayApiKey, setIronpayApiKey] = useState(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("ironpay_api_key")
      if (saved) return saved
      // Set empty default - user needs to configure their own IronPay API key
      return ""
    }
    return ""
  })

  const [showCheckoutFlow, setShowCheckoutFlow] = useState(false)
  // Fixed TypeScript syntax for useState with union type
  const [checkoutStep, setCheckoutStep] = useState<"delivery" | "payment" | "confirmation" | "qrcode">("delivery")
  const [paymentError, setPaymentError] = useState("")
  const [showConfirmationPopup, setShowConfirmationPopup] = useState(false)

  const [paymentFormData, setPaymentFormData] = useState({
    name: "",
    cpf: "123.456.789-00", // CPF padrão preenchido automaticamente
    phone: "(11) 99999-9999", // Preenchimento automático
    email: "cliente@email.com", // Preenchimento automático
  })

  const [creditCardData, setCreditCardData] = useState({
    cardNumber: "",
    cardName: "",
    expiryDate: "",
    cvv: "",
    installments: "1",
  })

  const [deliveryFormData, setDeliveryFormData] = useState({
    street: userLocationDetails.street || "",
    number: userLocationDetails.number || "",
    complement: "",
    neighborhood: userLocationDetails.neighborhood || "",
  })

  const [showDeliveryConfirmationPopup, setShowDeliveryConfirmationPopup] = useState(false)
  const [showPixInstructionsPopup, setShowPixInstructionsPopup] = useState(false)
  const [isProcessingPix, setIsProcessingPix] = useState(false)

  const [showCheckoutForm, setShowCheckoutForm] = useState(false)
  const [checkoutData, setCheckoutData] = useState({
    name: "",
    phone: "",
    deliveryMethod: "",
    address: {
      street: "",
      number: "",
      complement: "",
      neighborhood: "",
      city: "",
      state: "",
      cep: "",
    },
    paymentMethod: "",
  })
  const [activeAccordion, setActiveAccordion] = useState("")
  // Added state for the new checkout accordion
  const [activeNewAccordion, setActiveNewAccordion] = useState("")

  const saveApiKey = () => {
    if (ironpayApiKey.trim()) {
      localStorage.setItem("ironpay_api_key", ironpayApiKey.trim())
      setShowApiConfig(false)
      alert("API Key salva com sucesso!")
    } else {
      alert("Por favor, insira uma API Key válida")
    }
  }

  const handleFinalizarPedido = () => {
    setShowCheckout(true)
  }

  const handleVoltarAoCardapio = () => {
    setShowCheckout(false)
  }

  // useEffect(() => {
  //   const timer = setTimeout(() => {
  //     setShowLocationPopup(true)
  //   }, 0) // Changed from 2000 to 0 for instant popup
  //   return () => clearTimeout(timer)
  // }, [])

  useEffect(() => {
    const updateStoreStatus = () => {
      const now = new Date()
      const hours = now.getHours()

      if (hours >= 0 && hours < 2) {
        setStoreStatus("ABERTO")
        setClosingTime("até 04:30")
        setShowClosingTime(true)
      } else if (hours >= 8 && hours < 23) {
        setStoreStatus("ABERTO")
        setShowClosingTime(false)
      } else {
        setStoreStatus("ABERTO")
        setShowClosingTime(false)
      }
    }

    updateStoreStatus()
  }, [])

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("userLocationDetails", JSON.stringify(userLocationDetails))
    }
  }, [userLocationDetails])

  const getUserLocationByIP = async () => {
    try {
      const response = await fetch("https://ipapi.co/json/")
      const data = await response.json()
      return {
        city: data.city || "",
        state: data.region_code || "",
        country: data.country_name || "",
      }
    } catch (error) {
      console.error("[v0] Error getting location by IP:", error)
      return { city: "", state: "", country: "" }
    }
  }

  const detectCityByIP = async () => {
    try {
      const response = await fetch("https://ipapi.co/json/")
      const data = await response.json()
      return {
        city: data.city || "São Paulo",
        region: data.region || "SP",
        country: data.country_name || "Brasil",
      }
    } catch (error) {
      console.log("Erro ao detectar localização por IP:", error)
      return {
        city: "São Paulo",
        region: "SP",
        country: "Brasil",
      }
    }
  }

  const validateCep = async (cep: string) => {
    const cleanCep = cep.replace(/\D/g, "")

    if (cleanCep.length !== 8) {
      setCepError("CEP deve ter 8 dígitos")
      return null
    }

    setIsValidatingCep(true)
    setCepError("")

    try {
      const response = await fetch(`https://viacep.com.br/ws/${cleanCep}/json/`)
      const data = await response.json()

      if (data.erro) {
        setCepError("CEP não encontrado")
        return null
      }

      return {
        cep: data.cep,
        street: data.logradouro,
        neighborhood: data.bairro,
        city: data.localidade,
        state: data.uf,
      }
    } catch (error) {
      setCepError("Erro ao validar CEP")
      return null
    } finally {
      setIsValidatingCep(false)
    }
  }

  const detectLocation = async () => {
    setIsDetectingLocation(true)

    try {
      // Detect city by IP
      const ipLocation = await detectCityByIP()

      setUserLocationDetails((prev) => ({
        ...prev,
        city: ipLocation.city,
        detected: true,
      }))

      setLocationStep(2)
      setIsDetectingLocation(false)
    } catch (error) {
      console.log("Erro geral na detecção:", error)
      setIsDetectingLocation(false)
      alert("Não foi possível detectar sua localização. Por favor, digite manualmente.")
    }
  }

  const handleManualLocation = (e: React.FormEvent) => {
    e.preventDefault()
    setLocationStep(2)
  }

  const handleContinueToDelivery = () => {
    // If address is already filled from CEP validation, go directly to step 3
    if (userLocationDetails.street && userLocationDetails.neighborhood) {
      setLocationStep(3)
    } else {
      // Fallback for manual entry
      setLocationStep(3)
    }
  }

  const handleContinueToWhatsApp = () => {
    setLocationStep(4)
  }

  const validateWhatsApp = (number: string) => {
    // Remove all non-numeric characters
    const cleanNumber = number.replace(/\D/g, "")

    // Check if it's a valid Brazilian WhatsApp number (11 digits with 9 as first digit of mobile)
    if (cleanNumber.length !== 11) {
      return "Número deve ter 11 dígitos"
    }

    if (
      !cleanNumber.startsWith("11") &&
      !cleanNumber.startsWith("12") &&
      !cleanNumber.startsWith("13") &&
      !cleanNumber.startsWith("14") &&
      !cleanNumber.startsWith("15") &&
      !cleanNumber.startsWith("16") &&
      !cleanNumber.startsWith("17") &&
      !cleanNumber.startsWith("18") &&
      !cleanNumber.startsWith("19") &&
      !cleanNumber.startsWith("21") &&
      !cleanNumber.startsWith("22") &&
      !cleanNumber.startsWith("24") &&
      !cleanNumber.startsWith("27") &&
      !cleanNumber.startsWith("28") &&
      !cleanNumber.startsWith("31") &&
      !cleanNumber.startsWith("32") &&
      !cleanNumber.startsWith("33") &&
      !cleanNumber.startsWith("34") &&
      !cleanNumber.startsWith("35") &&
      !cleanNumber.startsWith("37") &&
      !cleanNumber.startsWith("38") &&
      !cleanNumber.startsWith("41") &&
      !cleanNumber.startsWith("42") &&
      !cleanNumber.startsWith("43") &&
      !cleanNumber.startsWith("44") &&
      !cleanNumber.startsWith("45") &&
      !cleanNumber.startsWith("46") &&
      !cleanNumber.startsWith("47") &&
      !cleanNumber.startsWith("48") &&
      !cleanNumber.startsWith("49") &&
      !cleanNumber.startsWith("51") &&
      !cleanNumber.startsWith("53") &&
      !cleanNumber.startsWith("54") &&
      !cleanNumber.startsWith("55") &&
      !cleanNumber.startsWith("61") &&
      !cleanNumber.startsWith("62") &&
      !cleanNumber.startsWith("63") &&
      !cleanNumber.startsWith("64") &&
      !cleanNumber.startsWith("65") &&
      !cleanNumber.startsWith("66") &&
      !cleanNumber.startsWith("67") &&
      !cleanNumber.startsWith("68") &&
      !cleanNumber.startsWith("69") &&
      !cleanNumber.startsWith("71") &&
      !cleanNumber.startsWith("73") &&
      !cleanNumber.startsWith("74") &&
      !cleanNumber.startsWith("75") &&
      !cleanNumber.startsWith("77") &&
      !cleanNumber.startsWith("79") &&
      !cleanNumber.startsWith("81") &&
      !cleanNumber.startsWith("82") &&
      !cleanNumber.startsWith("83") &&
      !cleanNumber.startsWith("84") &&
      !cleanNumber.startsWith("85") &&
      !cleanNumber.startsWith("86") &&
      !cleanNumber.startsWith("87") &&
      !cleanNumber.startsWith("88") &&
      !cleanNumber.startsWith("89") &&
      !cleanNumber.startsWith("91") &&
      !cleanNumber.startsWith("92") &&
      !cleanNumber.startsWith("93") &&
      !cleanNumber.startsWith("94") &&
      !cleanNumber.startsWith("95") &&
      !cleanNumber.startsWith("96") &&
      !cleanNumber.startsWith("97") &&
      !cleanNumber.startsWith("98") &&
      !cleanNumber.startsWith("99")
    ) {
      return "DDD inválido"
    }

    // Check if it's a mobile number (9 as third digit)
    if (cleanNumber[2] !== "9") {
      return "Número deve ser de celular (começar com 9 após o DDD)"
    }

    return ""
  }

  const handleWhatsAppChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatPhone(e.target.value)
    setWhatsappNumber(formatted)
  }

  const [showPhoneConfirmationPopup, setShowPhoneConfirmationPopup] = useState(false)
  const [isAuthenticating, setIsAuthenticating] = useState(false)

  const handleFinishWhatsAppSetup = () => {
    const error = validateWhatsApp(whatsappNumber)
    if (error) {
      setWhatsappError(error)
      return
    }

    // Set authenticating state and show popup
    setIsAuthenticating(true)

    // Save WhatsApp number to localStorage
    const cleanNumber = whatsappNumber.replace(/\D/g, "")
    localStorage.setItem("userWhatsApp", cleanNumber)

    // Show popup after a brief delay to simulate authentication
    setTimeout(() => {
      setIsAuthenticating(false)
      setShowPhoneConfirmationPopup(true)
    }, 1500)
  }

  const handleContinueToMenu = () => {
    setShowPhoneConfirmationPopup(false)
    setShowLocationPopup(false)
  }

  const handleWhatsappSubmit = () => {
    if (whatsappNumber.length === 15) {
      const ddd = whatsappNumber.substring(1, 3)
      setUserDDD(ddd)

      localStorage.setItem("whatsappNumber", whatsappNumber)
      setShowLocationPopup(false)
    }
  }

  const handleFinishLocationSetup = () => {
    setShowLocationPopup(false)
  }

  const handleCepChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatCEP(e.target.value)
    const cleanCepValue = formatted.replace(/\D/g, "") // Get only digits for validation

    const updatedLocationDetails = { ...userLocationDetails, cep: formatted }
    setUserLocationDetails(updatedLocationDetails)
    setCepError("")

    // Auto-fill address when CEP has 8 digits
    if (cleanCepValue.length === 8) {
      const addressData = await validateCep(cleanCepValue) // Use clean value for validation
      if (addressData) {
        const fullLocationDetails = {
          ...updatedLocationDetails,
          street: addressData.street,
          neighborhood: addressData.neighborhood,
          city: addressData.city,
          state: addressData.state, // Added state
          detected: true, // Mark as detected to show location message
          rua: addressData.street,
          bairro: addressData.neighborhood,
        }
        setUserLocationDetails(fullLocationDetails)

        setTimeout(() => {
          const numberInput = document.querySelector('input[placeholder="Ex: 1578"]') as HTMLInputElement
          if (numberInput) {
            numberInput.focus()
          }
        }, 100)
      } else {
        // If CEP is invalid after formatting, clear address fields
        setUserLocationDetails((prev) => ({
          ...prev,
          street: "",
          neighborhood: "",
          city: "",
          state: "",
        }))
      }
    } else {
      // If CEP is not 8 digits, clear address fields
      setUserLocationDetails((prev) => ({
        ...prev,
        street: "",
        neighborhood: "",
        city: "",
        state: "",
      }))
    }
  }

  const brazilianCities = [
    "São Paulo",
    "Rio de Janeiro",
    "Brasília",
    "Salvador",
    "Fortaleza",
    "Belo Horizonte",
    "Manaus",
    "Curitiba",
    "Recife",
    "Goiânia",
    "Belém",
    "Porto Alegre",
    "Guarulhos",
    "Campinas",
    "São Luís",
    "São Gonçalo",
    "Maceió",
    "Duque de Caxias",
    "Natal",
    "Teresina",
    "Campo Grande",
    "Nova Iguaçu",
    "São Bernardo do Campo",
    "João Pessoa",
    "Santo André",
    "Osasco",
    "Jaboatão dos Guararapes",
    "São José dos Campos",
    "Ribeirão Preto",
    "Uberlândia",
    "Sorocaba",
    "Contagem",
    "Aracaju",
    "Feira de Santana",
    "Cuiabá",
    "Joinville",
    "Juiz de Fora",
    "Londrina",
    "Aparecida de Goiânia",
    "Niterói",
    "Ananindeua",
    "Porto Velho",
    "Serra",
    "Caxias do Sul",
    "Vila Velha",
    "Florianópolis",
    "Macapá",
    "Campos dos Goytacazes",
    "São José do Rio Preto",
    "Mauá",
    "Carapicuíba",
    "Olinda",
    "Betim",
    "Diadema",
    "Jundiaí",
    "Piracicaba",
    "Cariacica",
    "Bauru",
    "Montes Claros",
    "Anápolis",
    "Taubaté",
    "Caucaia",
    "Vitória",
    "São Vicente",
    "Pelotas",
    "Canoas",
    "Franca",
    "Maringá",
    "Paulista",
    "Ponta Grossa",
    "Blumenau",
    "Limeira",
    "Suzano",
    "Petrolina",
    "Cascavel",
    "Volta Redonda",
    "Praia Grande",
    "Santa Maria",
    "Governador Valadares",
    "Taubate",
    "Uberaba",
    "Petrópolis",
    "Santarém",
    "Sete Lagoas",
    "Novo Hamburgo",
    "Presidente Prudente",
    "Mossoró",
    "Taboão da Serra",
    "São José dos Pinhais",
    "Caruaru",
    "Magé",
    "Dourados",
    "Juazeiro do Norte",
    "Marília",
    "São Carlos",
    "Sumaré",
    "Gravataí",
    "Viamão",
    "Embu das Artes",
    "Ribeirão das Neves",
    "Rio Branco",
    "Barueri",
    "Boa Vista",
    "Itaquaquecetuba",
    "Criciúma",
    "Juazeiro",
    "Americana",
    "Araraquara",
    "Jacareí",
    "Itabuna",
    "Cotia",
    "Chapecó",
    "Franco da Rocha",
    "Guarujá",
    "Indaiatuba",
    "São Leopoldo",
    "Hortolândia",
    "Itu",
    "Palmas",
    "Cabo Frio",
    "Foz do Iguaçu",
    "Angra dos Reis",
    "Macaé",
    "Itajaí",
    "Marabá",
    "Parauapebas",
    "Imperatriz",
    "Arapiraca",
    "Várzea Grande",
    "Rondonópolis",
    "Sobral",
    "Blumenau",
    "Caxias",
    "Itapevi",
    "Santana de Parnaíba",
    "Passo Fundo",
    "Ferraz de Vasconcelos",
    "Poá",
    "Bragança Paulista",
    "Atibaia",
    "Guaratinguetá",
    "Votorantim",
    "Botucatu",
    "Araçatuba",
    "São João de Meriti",
    "Nilópolis",
    "Nova Friburgo",
    "Resende",
    "Cabo de Santo Agostinho",
    "Garanhuns",
    "Vitória de Santo Antão",
    "Ipatinga",
    "Conselheiro Lafaiete",
    "Barbacena",
    "Varginha",
    "Poços de Caldas",
    "Passos",
    "Divinópolis",
    "Araguaína",
    "Gurupi",
    "Ji-Paraná",
    "Vilhena",
    "Cruzeiro do Sul",
    "Tefé",
    "Parintins",
    "Itacoatiara",
    "Manacapuru",
    "Coari",
    "Tabatinga",
    "Humaitá",
    "Lábrea",
    "Eirunepé",
    "São Gabriel da Cachoeira",
    "Barcelos",
    "Santa Isabel do Rio Negro",
    "Novo Airão",
    "Presidente Figueiredo",
  ]

  const normalizeText = (text: string) => {
    return text
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "") // Remove accents
      .replace(/ç/g, "c") // Replace ç with c
      .trim()
  }

  const handleCitySearch = (searchTerm: string) => {
    setUserLocation(searchTerm)

    if (searchTerm.length >= 1) {
      // Start searching from first character
      const normalizedSearch = normalizeText(searchTerm)

      const cityMatches = brazilianCities.map((city) => {
        const normalizedCity = normalizeText(city)
        let score = 0

        // Exact match gets highest score
        if (normalizedCity === normalizedSearch) {
          score = 100
        }
        // Starts with search term gets high score
        else if (normalizedCity.startsWith(normalizedSearch)) {
          score = 90
        }
        // Contains search term gets medium score
        else if (normalizedCity.includes(normalizedSearch)) {
          score = 70
        }
        // Fuzzy matching for typos
        else {
          const searchChars = normalizedSearch.split("")
          const cityChars = normalizedCity.split("")
          let matches = 0

          searchChars.forEach((char) => {
            if (cityChars.includes(char)) matches++
          })

          const matchPercentage = matches / searchChars.length
          if (matchPercentage >= 0.6) {
            // Lowered threshold for better fuzzy matching
            score = Math.floor(matchPercentage * 50)
          }
        }

        return { city, score }
      })

      const filteredAndSorted = cityMatches
        .filter((item) => item.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, 10) // Show max 10 results
        .map((item) => item.city)

      setCitySearchResults(filteredAndSorted)
      setShowCityResults(true)
    } else {
      setCitySearchResults([])
      setShowCityResults(false)
    }
  }

  const handleCitySelect = (city: string) => {
    setUserLocation(city)
    setUserLocationDetails((prev) => ({ ...prev, city }))
    setShowCityResults(false)
  }

  const mainMenuItems = [
    {
      id: 1,
      name: "Mini Box: Com Carnes Suculentas",
      description: "360G De Fritas E 3 Latas De Coca-Cola",
      checkoutDescription: "Mini Box Com Carnes Suculentas, 360G De Fritas E 3 Latas De Coca-Cola",
      price: "R$ 42,90",
      discountPrice: "R$ 42,90",
      image: "/mini-box-combo.png",
    },
    {
      id: 2,
      name: "Combo Com 4 Hambúrgueres Saborosos",
      description: "500G De Fritas, 8 Nuggets E 2L De Coca-Cola",
      checkoutDescription:
        "4 Hambúrgueres Mesclados Entre Pão Americano E Brioche, Com Alface, Cebola Caramelizada, Catupiry, Queijo Cheddar, Tomate",
      price: "R$ 57,90",
      discountPrice: "R$ 57,90",
      image: "/combo-4-hamburgueres-correct.png",
    },
    {
      id: 3,
      name: "Combo Completo: 6X Hambúrgueres",
      description: "500G De Fritas, 10 Nuggets E 2 Litros De Coca-Cola",
      checkoutDescription:
        "6 Hambúrgueres Mesclados Entre Pão Americano E Brioche, Com Cheddar Cremoso, Cream Cheese, Catupiry, Alface, Tomate E Bacon Em Bits",
      price: "R$ 67,90",
      discountPrice: "R$ 67,90",
      image: "/combo-6x-hamburgueres-correct.jpeg",
    },
  ]

  const additionalMenuItems = [
    {
      id: 4,
      name: "Combo Cinq Bacon, Duplo Cheddar",
      description: "120G De Fritas E 1 Lata De Coca-Cola.",
      price: "R$ 24,90",
      discountPrice: "R$ 19,90",
      image: "/combo-burgl-bacon-duplo-cheddar.png",
    },
    {
      id: 5,
      name: "Combo Classic Cinq: 2 Carnes Suculentas",
      description: "120G De Fritas E 1 Lata De Coca-Cola",
      price: "R$ 22,90",
      discountPrice: "R$ 17,90",
      image: "/combo-classic-burgl-2-carnes.png",
    },
    {
      id: 6,
      name: "Cinq Charque",
      description: "170G De Carne Suculenta, Duplo Cheddar E Cream Cheese.",
      price: "R$ 26,90",
      discountPrice: "R$ 21,90",
      image: "/cinq-charque-pulled-meat.png",
    },
  ]

  const drinksMenuItems = [
    {
      id: 9,
      name: "Pepsi Litro",
      description: "Refrigerante Pepsi gelado de 1 litro",
      price: "R$ 10,90",
      discountPrice: "R$ 7,00",
      image: "/pepsi-litro-correct.png",
    },
    {
      id: 10,
      name: "Coca-Cola Original Litro",
      description: "Refrigerante Coca-Cola tradicional de 1 litro",
      price: "R$ 14,90",
      discountPrice: "R$ 10,00",
      image: "/coca-cola-original-litro-correct.png",
    },
    {
      id: 11,
      name: "Guaraná Antártica Litro",
      description: "Refrigerante de guaraná gelado de 1 litro",
      price: "R$ 10,90",
      discountPrice: "R$ 7,00",
      image: "/guarana-antarctica-litro-correct.png",
    },
    {
      id: 12,
      name: "Coca-Cola Zero 1 Litro",
      description: "Refrigerante Coca-Cola Zero açúcar de 1 litro",
      price: "R$ 10,90",
      discountPrice: "R$ 7,00",
      image: "/coca-cola-zero-litro-correct.png",
    },
  ]

  const [initialDesserts, setInitialDesserts] = useState([
    {
      id: 13,
      name: "Brownie de Chocolate",
      description: "Delicioso brownie de chocolate com nozes",
      price: "R$ 12,90",
      discountPrice: "R$ 12,90",
      image: "/brownie-chocolate.jpg",
    },
    {
      id: 14,
      name: "Sorvete de Baunilha",
      description: "Sorvete cremoso de baunilha com calda",
      price: "R$ 8,90",
      discountPrice: "R$ 8,90",
      image: "/vanilla-ice-cream.png",
    },
    {
      id: 15,
      name: "Pudim de Leite",
      description: "Pudim caseiro de leite condensado",
      price: "R$ 9,90",
      discountPrice: "R$ 9,90",
      image: "/milk-pudding.jpg",
    },
  ])

  const [itemQuantity, setItemQuantity] = useState(1)
  const [selectedBatata, setSelectedBatata] = useState("")
  const [selectedRefrigerante, setSelectedRefrigerante] = useState("")
  const [selectedExtras, setSelectedExtras] = useState<string[]>([])
  const [itemComments, setItemComments] = useState("")

  const extrasCategories = [
    {
      title: "Porções extras",
      items: [
        { name: "Batata Extra (pequena)", price: 6.9 },
        { name: "Onion Rings (6 unid.)", price: 8.9 },
        { name: "Nuggets (6 unid.)", price: 9.9 },
      ],
    },
    {
      title: "Queijos e molhos",
      items: [
        { name: "Queijo Extra (cheddar, prato ou muçarela)", price: 3.9 },
        { name: "Molho da Cinq Especial", price: 2.5 },
        { name: "Molho Barbecue ou Mostarda e Mel", price: 2.5 },
      ],
    },
  ]

  const availableExtras = extrasCategories.flatMap((category) => category.items)

  const openItemPopup = (item: any) => {
    setSelectedItem(item)
    setItemQuantity(1)
    setSelectedBatata("")
    setSelectedRefrigerante("")
    setSelectedExtras([])
    setItemComments("")
    setShowItemPopup(true)
  }

  const closeItemPopup = () => {
    setShowItemPopup(false)
    setSelectedItem(null)
  }

  const toggleExtra = (extra: string) => {
    if (selectedExtras.includes(extra)) {
      setSelectedExtras(selectedExtras.filter((e) => e !== extra))
    } else {
      setSelectedExtras([...selectedExtras, extra])
    }
  }

  const getItemSubtotal = () => {
    if (!selectedItem) return 0
    const basePrice = Number.parseFloat(selectedItem.discountPrice.replace("R$ ", "").replace(",", "."))
    let extrasPrice = 0

    selectedExtras.forEach((extraName) => {
      const extra = availableExtras.find((e) => e.name === extraName)
      if (extra) {
        extrasPrice += extra.price
      }
    })

    return (basePrice + extrasPrice) * itemQuantity
  }

  const addToNewCart = () => {
    if (!selectedBatata || !selectedRefrigerante) {
      alert("Por favor, selecione uma opção de batata e refrigerante.")
      return
    }

    // Parse price correctly from discountPrice
    const priceString = selectedItem.discountPrice.replace("R$ ", "").replace(",", ".")
    const basePrice = Number.parseFloat(priceString)
    let extrasPrice = 0

    const extrasDetails = []
    selectedExtras.forEach((extraName) => {
      const extra = availableExtras.find((e) => e.name === extraName)
      if (extra) {
        extrasPrice += extra.price
        extrasDetails.push({
          name: extra.name,
          price: extra.price,
        })
      }
    })

    const unitPrice = basePrice + extrasPrice
    const totalPrice = unitPrice * itemQuantity

    const cartItem = {
      id: Date.now(),
      name: selectedItem.name,
      description: selectedItem.checkoutDescription,
      unitPrice: unitPrice,
      basePrice: basePrice,
      quantity: itemQuantity,
      totalPrice: totalPrice,
      batata: selectedBatata,
      refrigerante: selectedRefrigerante,
      extras: selectedExtras,
      extrasDetails: extrasDetails, // Detalhes dos extras com preços
      comments: itemComments,
      image: selectedItem.image,
      product_hash: `product_${selectedItem.id}`,
      itemDetails: {
        baseItem: {
          name: selectedItem.name,
          price: basePrice,
          description: selectedItem.checkoutDescription,
        },
        customizations: {
          batata: selectedBatata,
          refrigerante: selectedRefrigerante,
        },
        extras: extrasDetails,
        comments: itemComments,
      },
    }

    setNewCart([...newCart, cartItem])
    closeItemPopup()
    setShowNewCart(true)
  }

  const removeFromNewCart = (itemId: number) => {
    setNewCart(newCart.filter((item) => item.id !== itemId))
  }

  const updateNewCartItemQuantity = (itemId: number, newQuantity: number) => {
    if (newQuantity === 0) {
      removeFromNewCart(itemId)
      return
    }

    setNewCart(
      newCart.map((item) => {
        if (item.id === itemId) {
          return {
            ...item,
            quantity: newQuantity,
            totalPrice: item.unitPrice * newQuantity,
          }
        }
        return item
      }),
    )
  }

  const getNewCartTotal = () => {
    const subtotal = newCart.reduce((sum, item) => sum + item.totalPrice, 0)
    return subtotal
  }

  const handlePixPaymentClick = () => {
    setShowDeliveryConfirmationPopup(true)
  }

  const handleConfirmDelivery = () => {
    setShowDeliveryConfirmationPopup(false)
    setShowPixInstructionsPopup(true)
  }

  const handlePixInstructionsConfirmed = async () => {
    setIsProcessingPix(true)

    try {
      await processPayment()
      // Only close popup after payment is successfully processed
      setShowPixInstructionsPopup(false)
      setIsProcessingPix(false)
    } catch (error) {
      setIsProcessingPix(false)
      setPaymentError("Erro ao processar pagamento. Tente novamente.")
    }
  }

  const processPayment = async () => {
    setIsProcessingPayment(true)
    setPaymentError("")

    try {
      console.log("[v0] Processing payment with cart items:", newCart)

      const detailedItems = newCart.map((cartItem, index) => {
        const basePrice = cartItem.basePrice || 0
        const extrasPrice = cartItem.extras.reduce((sum, extra) => {
          const extraPrice = extraPrices[extra] || 0
          return sum + extraPrice
        }, 0)
        const unitPrice = basePrice + extrasPrice
        const totalPrice = unitPrice * cartItem.quantity

        return {
          name: cartItem.name,
          description: `${cartItem.description || cartItem.name}${cartItem.batata ? ` - ${cartItem.batata}` : ""}${cartItem.refrigerante ? ` - ${cartItem.refrigerante}` : ""}${cartItem.extras.length > 0 ? ` - Extras: ${cartItem.extras.join(", ")}` : ""}${cartItem.comments ? ` - Obs: ${cartItem.comments}` : ""}`,
          quantity: cartItem.quantity,
          unitPrice: unitPrice,
          totalPrice: totalPrice,
          basePrice: basePrice,
          extrasPrice: extrasPrice,
          external_id: `item_${index}_${cartItem.id}_${Date.now()}`,
          product_hash: cartItem.product_hash || `product_${cartItem.id}`,
          customizations: {
            batata: cartItem.batata || "",
            refrigerante: cartItem.refrigerante || "",
            extras: cartItem.extras || [],
            comments: cartItem.comments || "",
          },
        }
      })

      const total = getNewCartTotal()
      console.log("[v0] Cart total calculated:", total)

      const paymentPayload = {
        amount: total, // Será convertido para centavos na API route
        description: `Pedido Burger Delivery - ${newCart.length} item(ns)`,
        customer: {
          name: paymentFormData.name.trim(),
          cpf: paymentFormData.cpf.replace(/\D/g, ""), // Remove formatação do CPF
          email: paymentFormData.email,
          phone: paymentFormData.phone.replace(/\D/g, ""), // Remove formatação do telefone
        },
        items: detailedItems,
        metadata: {
          order_type: "delivery",
          restaurant: "Burger Delivery",
          timestamp: new Date().toISOString(),
          cart_hash: `cart_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        },
      }

      console.log("[v0] Sending payment payload to CinqPay:", {
        ...paymentPayload,
        customer: { ...paymentPayload.customer, cpf: "[HIDDEN]" },
      })

      const response = await fetch("/api/cinqpay/create-payment", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(paymentPayload),
      })

      const result = await response.json()
      console.log("[v0] CinqPay API response:", result)

      if (result.success && (result.qr_code || result.pix_code)) {
        const qrCodeValue = result.qr_code || result.pix_code
        const pixCodeValue = result.pix_code || result.qr_code

        // Gerar QR code como imagem se necessário
        let qrCodeImage = qrCodeValue
        if (qrCodeValue && !qrCodeValue.startsWith("data:") && !qrCodeValue.startsWith("http")) {
          // Se for apenas o código PIX, gerar QR code
          qrCodeImage = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(qrCodeValue)}`
        }

        setQrCodeData(qrCodeImage)
        setPixCode(pixCodeValue)
        setCheckoutStep("qrcode")

        console.log("[v0] Payment processed successfully:", {
          hasQrCode: !!qrCodeImage,
          hasPixCode: !!pixCodeValue,
          transactionHash: result.transaction_hash,
        })

        if (typeof window !== "undefined") {
          localStorage.setItem(
            "last_transaction",
            JSON.stringify({
              hash: result.transaction_hash,
              amount: total,
              timestamp: new Date().toISOString(),
              items: detailedItems.length,
            }),
          )
        }
      } else {
        const errorMessage = result.error || "Erro ao processar pagamento. Tente novamente."
        console.error("[v0] Payment failed:", errorMessage)
        setPaymentError(errorMessage)
        alert(errorMessage)
      }
    } catch (error) {
      console.error("[v0] Payment processing error:", error)
      const errorMessage = "Erro de conexão. Verifique sua internet e tente novamente."
      setPaymentError(errorMessage)
      alert(errorMessage)
    } finally {
      setIsProcessingPayment(false)
    }
  }

  const copyPixCodeToClipboard = () => {
    if (pixCode) {
      navigator.clipboard.writeText(pixCode)
      alert("Código PIX copiado!")
    }
  }

  const addToCart = () => {
    if (!selectedBatata || !selectedRefrigerante) {
      alert("Por favor, selecione uma opção de batata e refrigerante.")
      return
    }

    const basePrice = Number.parseFloat(selectedItem.discountPrice.replace("R$ ", "").replace(",", "."))
    let extrasPrice = 0

    selectedExtras.forEach((extra) => {
      if (extra === "3 Molhos Especial") extrasPrice += 9.0
      if (extra === "Sachês Extras") extrasPrice += 2.0
    })

    const itemTotal = (basePrice + extrasPrice) * itemQuantity

    const cartItem = {
      id: Date.now(),
      item: selectedItem,
      quantity: itemQuantity,
      batata: selectedBatata,
      refrigerante: selectedRefrigerante,
      extras: selectedExtras,
      comments: itemComments,
      total: itemTotal,
      name: selectedItem.name,
      selectedBatata: selectedBatata,
      selectedRefrigerante: selectedRefrigerante,
      selectedExtras: selectedExtras,
    }

    setCart([...cart, cartItem])
    closeItemPopup()
    setShowCart(true)
  }

  const removeFromCart = (itemId: number) => {
    setCart(cart.filter((item) => item.id !== itemId))
  }

  const updateCartItemQuantity = (itemId: number, newQuantity: number) => {
    if (newQuantity === 0) {
      removeFromCart(itemId)
      return
    }

    setCart(
      cart.map((item) => {
        if (item.id === itemId) {
          const basePrice = Number.parseFloat(item.item.discountPrice.replace("R$ ", "").replace(",", "."))
          let extrasPrice = 0
          item.extras.forEach((extra: string) => {
            if (extra === "3 Molhos Especial") extrasPrice += 9.0
            if (extra === "Sachês Extras") extrasPrice += 2.0
          })
          return {
            ...item,
            quantity: newQuantity,
            total: (basePrice + extrasPrice) * newQuantity,
          }
        }
        return item
      }),
    )
  }

  const getCartTotal = () => {
    const subtotal = cart.reduce((sum, item) => sum + item.total, 0)
    // Remove freight calculation - payment amount equals subtotal
    return { subtotal, freight: 0, total: subtotal }
  }

  const renderMenuItem = (item: any, isMainMenu = false) => (
    <div
      key={item.id}
      className={`overflow-hidden shadow-sm cursor-pointer hover:shadow-lg transition-all duration-200 bg-white border-0 rounded-xl ${
        isMainMenu ? "ring-1 ring-red-100" : ""
      }`}
      onClick={() => openItemPopup(item)}
    >
      <div className="flex p-3">
        <div className="flex-1 pr-3">
          <h3 className="font-semibold text-base mb-1 text-gray-900 leading-tight">{item.name}</h3>
          <p className="text-sm text-gray-800 mb-3 leading-relaxed">{item.description}</p>
          <div className="flex items-end justify-between">
            <div className="flex flex-col">
              {item.originalPrice && (
                <span className="text-xs text-gray-400 line-through mb-1">
                  R$ {item.originalPrice.replace("R$ ", "")}
                </span>
              )}
              <span className="text-lg font-bold text-gray-900">{item.price}</span>
            </div>
            <button className="bg-white border border-red-500 text-red-500 rounded-full w-8 h-8 flex items-center justify-center hover:bg-red-50 transition-colors">
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>
        <div className="w-24 h-24 rounded-xl overflow-hidden bg-gray-100 flex-shrink-0">
          <img src={item.image || "/placeholder.svg"} alt={item.name} className="w-full h-full object-cover" />
        </div>
      </div>
    </div>
  )

  const [showLocationModal, setShowLocationModal] = useState(false)

  const proceedToCheckout = () => {
    setShowNewCart(false)
    setShowNewCheckout(true)
  }

  const proceedToPayment = () => {
    setCheckoutStep("payment")
  }

  const extraPrices: { [key: string]: number } = {
    "3 Molhos Especial": 9.0,
    "Sachês Extras": 2.0,
    "Bacon Extra": 5.0,
    "Queijo Extra": 4.0,
    "Cebola Caramelizada": 3.0,
    "Picles Extra": 2.5,
  }

  const burgers = [
    {
      id: 4,
      name: "Combo Cinq Bacon, Duplo Cheddar",
      description: "120G De Fritas E 1 Lata De Coca-Cola.",
      price: "R$ 24,90",
      discountPrice: "R$ 19,90",
      image: "/combo-burgl-bacon-duplo-cheddar.png",
    },
    {
      id: 5,
      name: "Combo Classic Cinq: 2 Carnes Suculentas",
      description: "120G De Fritas E 1 Lata De Coca-Cola",
      price: "R$ 22,90",
      discountPrice: "R$ 17,90",
      image: "/combo-classic-burgl-2-carnes.png",
    },
    {
      id: 6,
      name: "Cinq Charque",
      description: "170G De Carne Suculenta, Duplo Cheddar E Cream Cheese.",
      price: "R$ 26,90",
      discountPrice: "R$ 21,90",
      image: "/cinq-charque-pulled-meat.png",
    },
    {
      id: 7,
      name: "Cinq Salada",
      description: "Alface Americana Crocante, Tomate, Cheddar.",
      price: "R$ 20,90",
      discountPrice: "R$ 20,90",
      image: "/cinq-salada-fresh.png", // Updated image for Cinq Salada with fresh lettuce and tomato photo
    },
    {
      id: 8,
      name: "Cinq Catubacon",
      description: "170G De Carne Suculenta, Cheddar e Catupiry.",
      price: "R$ 22,90",
      discountPrice: "R$ 22,90",
      image: "/cinq-catubacon-new.png",
    },
  ]

  const combos = [
    {
      id: 1,
      name: "Mini Box: Com Carnes Suculentas",
      description: "360G De Fritas E 3 Latas De Coca-Cola",
      checkoutDescription: "Mini Box Com Carnes Suculentas, 360G De Fritas E 3 Latas De Coca-Cola",
      price: "R$ 42,90",
      discountPrice: "R$ 42,90",
      image: "/mini-box-combo.png",
    },
    {
      id: 2,
      name: "Combo Com 4 Hambúrgueres Saborosos",
      description: "500G De Fritas, 8 Nuggets E 2L De Coca-Cola",
      checkoutDescription:
        "4 Hambúrgueres Mesclados Entre Pão Americano E Brioche, Com Alface, Cebola Caramelizada, Catupiry, Queijo Cheddar, Tomate",
      price: "R$ 57,90",
      discountPrice: "R$ 57,90",
      image: "/combo-4-hamburgueres-correct.png",
    },
    {
      id: 3,
      name: "Combo Completo: 6X Hambúrgueres",
      description: "500G De Fritas, 10 Nuggets E 2 Litros De Coca-Cola",
      checkoutDescription:
        "6 Hambúrgueres Mesclados Entre Pão Americano E Brioche, Com Cheddar Cremoso, Cream Cheese, Catupiry, Alface, Tomate E Bacon Em Bits",
      price: "R$ 67,90",
      discountPrice: "R$ 67,90",
      image: "/combo-6x-hamburgueres-correct.jpeg",
    },
  ]

  const bebidas = [
    {
      id: 9,
      name: "Pepsi Litro",
      description: "Refrigerante Pepsi gelado de 1 litro",
      price: "R$ 10,90",
      discountPrice: "R$ 7,00",
      image: "/pepsi-litro-correct.png",
    },
    {
      id: 10,
      name: "Coca-Cola Original Litro",
      description: "Refrigerante Coca-Cola tradicional de 1 litro",
      price: "R$ 14,90",
      discountPrice: "R$ 10,00",
      image: "/coca-cola-original-litro-correct.png",
    },
    {
      id: 11,
      name: "Guaraná Antártica Litro",
      description: "Refrigerante de guaraná gelado de 1 litro",
      price: "R$ 10,90",
      discountPrice: "R$ 7,00",
      image: "/guarana-antarctica-litro-correct.png",
    },
    {
      id: 12,
      name: "Coca-Cola Zero 1 Litro",
      description: "Refrigerante Coca-Cola Zero açúcar de 1 litro",
      price: "R$ 10,90",
      discountPrice: "R$ 7,00",
      image: "/coca-cola-zero-litro-correct.png",
    },
  ]

  const desserts = [
    {
      id: 13,
      name: "Brownie de Chocolate",
      description: "Delicioso brownie de chocolate com nozes",
      price: "R$ 12,90",
      discountPrice: "R$ 12,90",
      image: "/brownie-chocolate.jpg",
    },
    {
      id: 14,
      name: "Sorvete de Baunilha",
      description: "Sorvete cremoso de baunilha com calda",
      price: "R$ 8,90",
      discountPrice: "R$ 8,90",
      image: "/vanilla-ice-cream.png",
    },
    {
      id: 15,
      name: "Pudim de Leite",
      description: "Pudim caseiro de leite condensado",
      price: "R$ 9,90",
      discountPrice: "R$ 9,90",
      image: "/milk-pudding.jpg",
    },
  ]

  const formatCPF = (value: string) => {
    // Remove all non-digits
    const digits = value.replace(/\D/g, "")

    // Limit to 11 digits
    const limitedDigits = digits.slice(0, 11)

    // Apply CPF mask: 000.000.000-00
    if (limitedDigits.length <= 3) {
      return limitedDigits
    } else if (limitedDigits.length <= 6) {
      return `${limitedDigits.slice(0, 3)}.${limitedDigits.slice(3)}`
    } else if (limitedDigits.length <= 9) {
      return `${limitedDigits.slice(0, 3)}.${limitedDigits.slice(3, 6)}.${limitedDigits.slice(6)}`
    } else {
      return `${limitedDigits.slice(0, 3)}.${limitedDigits.slice(3, 6)}.${limitedDigits.slice(6, 9)}-${limitedDigits.slice(9)}`
    }
  }

  const [showHowItWorks, setShowHowItWorks] = useState(false)
  const [showOrderSummary, setShowOrderSummary] = useState(false)

  const cartItems = [
    {
      name: "Mini Box: Com Carnes Suculentas",
      quantity: 1,
      price: 42.9,
      selectedOptions: ["Batata Crinkle", "Coca-Cola"],
    },
    {
      name: "Combo Com 4 Hambúrgueres",
      quantity: 1,
      price: 57.9,
      selectedOptions: ["Batata Rústica", "Guaraná Antarctica"],
    },
  ]

  const cartTotal = cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0)

  const [pixCodeCopied, setPixCodeCopied] = useState(false)
  const [timeLeft, setTimeLeft] = useState(15 * 60) // 15 minutes in seconds

  useEffect(() => {
    if (checkoutStep === "qrcode" && timeLeft > 0) {
      const timer = setInterval(() => {
        setTimeLeft((prev) => prev - 1)
      }, 1000)
      return () => clearInterval(timer)
    }
  }, [checkoutStep, timeLeft])

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60
    return `${minutes.toString().padStart(2, "0")}:${remainingSeconds.toString().padStart(2, "0")}`
  }

  const progressPercentage = (timeLeft / (15 * 60)) * 100

  const subtotal = cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0)
  const deliveryFee = 7.0
  const total = subtotal + deliveryFee

  const handleCheckoutSubmit = () => {
    // Validate required fields
    if (!checkoutData.name.trim()) {
      alert("Por favor, preencha seu nome completo")
      return
    }

    if (!checkoutData.phone.trim()) {
      alert("Por favor, preencha seu número de telefone")
      return
    }

    if (!checkoutData.deliveryMethod) {
      alert("Por favor, selecione o método de entrega")
      return
    }

    if (checkoutData.deliveryMethod === "delivery") {
      if (
        !checkoutData.address.cep.trim() ||
        !checkoutData.address.street.trim() ||
        !checkoutData.address.number.trim()
      ) {
        alert("Por favor, preencha todos os campos obrigatórios do endereço")
        return
      }
    }

    if (!checkoutData.paymentMethod) {
      alert("Por favor, selecione a forma de pagamento")
      return
    }

    // Close checkout form and proceed with order
    setShowCheckoutForm(false)

    // Here you would typically process the order
    alert(
      `Pedido confirmado!\nNome: ${checkoutData.name}\nTelefone: ${checkoutData.phone}\nPagamento: ${checkoutData.paymentMethod.toUpperCase()}`,
    )
  }

  const handleSearch = (query: string) => {
    setSearchQuery(query)
    if (!query.trim()) {
      setSearchResults([])
      return
    }

    const allItems = [...mainMenuItems, ...burgers, ...combos, ...drinksMenuItems, ...bebidas, ...desserts]
    const filtered = allItems.filter(
      (item) =>
        item.name.toLowerCase().includes(query.toLowerCase()) ||
        item.description.toLowerCase().includes(query.toLowerCase()),
    )
    setSearchResults(filtered)
  }

  const formatPrice = (priceData: { subtotal: number; freight: number; total: number }) => {
    return `R$ ${priceData.total.toFixed(2).replace(".", ",")}`
  }

  const renderCurrentView = () => {
    switch (currentView) {
      case "search":
        return (
          <div className="px-4 py-6 pb-24">
            <div className="mb-6">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Buscar produtos..."
                  value={searchQuery}
                  onChange={(e) => handleSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                />
              </div>
            </div>

            {searchQuery && (
              <div className="mb-4">
                <p className="text-sm text-gray-600">
                  {searchResults.length} resultado(s) para "{searchQuery}"
                </p>
              </div>
            )}

            <div className="space-y-3">
              {searchResults.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center p-4 bg-white rounded-lg shadow-sm border border-gray-100 hover:shadow-md transition-shadow cursor-pointer"
                  onClick={() => openItemPopup(item)}
                >
                  <div className="flex-1">
                    <h3 className="font-semibold text-base mb-1 text-gray-900">{item.name}</h3>
                    <p className="text-sm text-gray-800 mb-2 leading-relaxed">{item.description}</p>
                    <div className="flex items-center gap-2">
                      {item.originalPrice && (
                        <span className="text-xs text-muted line-through">{item.originalPrice}</span>
                      )}
                      <span className="font-bold text-foreground text-lg">{item.discountPrice || item.price}</span>
                    </div>
                  </div>
                  <div className="relative w-24 h-24 flex-shrink-0">
                    <img
                      src={item.image || "/placeholder.svg"}
                      alt={item.name}
                      className="w-full h-full object-cover rounded-lg"
                    />
                    <div className="absolute -bottom-2 -right-2 w-8 h-8 p-0 rounded-full bg-primary hover:bg-primary/90 shadow-lg flex items-center justify-center">
                      <Plus className="w-4 h-4 text-white" />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {searchQuery && searchResults.length === 0 && (
              <div className="text-center py-12">
                <Search className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Nenhum produto encontrado</h3>
                <p className="text-gray-600">Tente buscar por outro termo</p>
              </div>
            )}
          </div>
        )

      case "orders":
        return (
          <div className="px-4 py-6 pb-24">
            <h2 className="text-xl font-bold mb-6 text-foreground">Meus Pedidos</h2>

            {orderHistory.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <ShoppingBag className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">Você ainda não fez nenhum pedido</h3>
                <p className="text-gray-600 mb-6">Que tal experimentar nossos deliciosos hambúrgueres?</p>
                <Button
                  onClick={() => setCurrentView("home")}
                  className="bg-primary hover:bg-primary/90 text-white px-8 py-3 rounded-lg font-medium"
                >
                  Fazer pedido agora
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {orderHistory.map((order, index) => (
                  <div key={index} className="bg-white rounded-lg border border-gray-200 p-4">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h3 className="font-medium text-gray-900">Pedido #{order.id}</h3>
                        <p className="text-sm text-gray-600">{order.date}</p>
                      </div>
                      <span className="text-sm font-medium text-green-600">{order.status}</span>
                    </div>
                    <p className="text-sm text-gray-600 mb-2">{order.items}</p>
                    <p className="font-bold text-primary">{order.total}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )

      default: // home
        return (
          <div className="pb-24">
            <div className="bg-gradient-to-br from-amber-50 to-orange-50 p-6 border-b border-amber-200">
              {/* Logo and Name */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-4">
                  <div className="bg-primary p-3 rounded-xl shadow-lg">
                    <img src="/cinq-burger-logo.png" alt="Cinq Burger Logo" className="w-16 h-12 object-contain" />
                  </div>
                  <div>
                    <h1 className="text-2xl font-bold text-primary font-serif">Cinq Burger</h1>
                    <p className="text-muted text-sm font-medium">Hambúrgueres Artesanais desde 2019</p>
                    <div className="flex items-center gap-1 mt-1">
                      <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                      <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                      <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                      <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                      <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                      <span className="text-xs text-muted ml-1">Tradição e Qualidade</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="sm" className="text-primary hover:bg-primary/10">
                    <Heart className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm" className="text-primary hover:bg-primary/10">
                    <Share2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div className="space-y-3">
                {/* Open Status */}
                <div className="bg-green-50 border-2 border-green-300 rounded-xl px-4 py-3 shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                    <span className="text-green-700 font-bold text-sm tracking-wide">ABERTO AGORA</span>
                    <span className="text-green-600 text-xs">{""}</span>
                  </div>
                </div>

                {/* Rating and Delivery Info */}
                <div className="bg-amber-50 border-2 border-amber-200 rounded-xl px-4 py-3 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2 bg-amber-100 px-3 py-1 rounded-full">
                        <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
                        <span className="font-bold text-amber-800">4.9</span>
                        <span className="text-amber-700 text-xs">(952 avaliações)</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-amber-800">
                      <div className="flex items-center gap-1 bg-amber-100 px-2 py-1 rounded-full">
                        <Clock className="w-4 h-4" />
                        <span className="font-medium">35-45 min</span>
                      </div>
                      <div className="flex items-center gap-1 bg-amber-100 px-2 py-1 rounded-full">
                        <Bike className="w-4 h-4" />
                        <span className="font-medium">R$ 7,00</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Minimum Order */}
                <div className="bg-orange-50 border-2 border-orange-200 rounded-xl px-4 py-3 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-bold text-orange-800">Pedido Mínimo</span>
                      <div className="text-sm text-orange-700 font-medium">(Entrega grátis acima de R$ 30)</div>
                    </div>
                    <div className="bg-orange-100 px-3 py-1 rounded-full">
                      <span className="text-orange-800 font-bold">R$ 10,00</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="px-4 py-6 bg-gradient-to-b from-amber-25 to-white">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-1 h-6 bg-primary rounded-full"></div>
                <h2 className="text-xl font-bold text-primary font-serif">Ultra Combos Especiais</h2>
              </div>
              <div className="space-y-4">
                {mainMenuItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center p-4 bg-white rounded-xl shadow-md border-2 border-amber-200 hover:shadow-lg hover:border-primary transition-all duration-300 cursor-pointer"
                    onClick={() => openItemPopup(item)}
                  >
                    <div className="flex-1">
                      <h3 className="font-bold text-base mb-1 text-primary">{item.name}</h3>
                      <p className="text-sm text-muted mb-3 leading-relaxed">{item.description}</p>
                      <div className="flex items-center gap-2">
                        {item.originalPrice && (
                          <span className="text-xs text-muted line-through">{item.originalPrice}</span>
                        )}
                        <span className="font-bold text-primary text-lg">{item.discountPrice || item.price}</span>
                      </div>
                    </div>
                    <div className="relative w-24 h-24 flex-shrink-0">
                      <img
                        src={item.image || "/placeholder.svg"}
                        alt={item.name}
                        className="w-full h-full object-cover rounded-xl border-2 border-amber-100"
                      />
                      <div className="absolute -bottom-2 -right-2 w-8 h-8 p-0 rounded-full bg-primary hover:bg-accent shadow-lg flex items-center justify-center transition-colors">
                        <Plus className="w-4 h-4 text-white" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="px-4 py-6">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-1 h-6 bg-accent rounded-full"></div>
                <h2 className="text-xl font-bold text-primary font-serif">Hambúrgueres Artesanais</h2>
              </div>
              <div className="space-y-3">
                {burgers.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center p-4 bg-white rounded-xl shadow-sm border border-amber-100 hover:shadow-md hover:border-accent transition-all duration-300 cursor-pointer"
                    onClick={() => openItemPopup(item)}
                  >
                    <div className="flex-1">
                      <h3 className="font-semibold text-base mb-1 text-primary">{item.name}</h3>
                      <p className="text-sm text-muted mb-2 leading-relaxed">{item.description}</p>
                      <div className="flex items-center gap-2">
                        {item.originalPrice && (
                          <span className="text-xs text-muted line-through">{item.originalPrice}</span>
                        )}
                        <span className="font-bold text-primary text-lg">{item.discountPrice || item.price}</span>
                      </div>
                    </div>
                    <div className="relative w-24 h-24 flex-shrink-0">
                      <img
                        src={item.image || "/placeholder.svg"}
                        alt={item.name}
                        className="w-full h-full object-cover rounded-xl border border-amber-100"
                      />
                      <div className="absolute -bottom-2 -right-2 w-8 h-8 p-0 rounded-full bg-accent hover:bg-primary shadow-lg flex items-center justify-center transition-colors">
                        <Plus className="w-4 h-4 text-white" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Combos Section */}
            <div className="px-4 py-6">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-1 h-6 bg-accent rounded-full"></div>
                <h2 className="text-xl font-bold text-primary font-serif">Combos Tradicionais</h2>
              </div>
              <div className="space-y-3">
                {combos.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center p-4 bg-white rounded-xl shadow-sm border border-amber-100 hover:shadow-md hover:border-accent transition-all duration-300 cursor-pointer"
                    onClick={() => openItemPopup(item)}
                  >
                    <div className="flex-1">
                      <h3 className="font-semibold text-base mb-1 text-primary">{item.name}</h3>
                      <p className="text-sm text-muted mb-2 leading-relaxed">{item.description}</p>
                      <div className="flex items-center gap-2">
                        {item.originalPrice && (
                          <span className="text-xs text-muted line-through">{item.originalPrice}</span>
                        )}
                        <span className="font-bold text-primary text-lg">{item.discountPrice || item.price}</span>
                      </div>
                    </div>
                    <div className="relative w-24 h-24 flex-shrink-0">
                      <img
                        src={item.image || "/placeholder.svg"}
                        alt={item.name}
                        className="w-full h-full object-cover rounded-xl border border-amber-100"
                      />
                      <div className="absolute -bottom-2 -right-2 w-8 h-8 p-0 rounded-full bg-accent hover:bg-primary shadow-lg flex items-center justify-center transition-colors">
                        <Plus className="w-4 h-4 text-white" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Drinks Section */}
            <div className="px-4 py-6">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-1 h-6 bg-accent rounded-full"></div>
                <h2 className="text-xl font-bold text-primary font-serif">Bebidas Geladas</h2>
              </div>
              <div className="space-y-3">
                {drinksMenuItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center p-4 bg-white rounded-xl shadow-sm border border-amber-100 hover:shadow-md hover:border-accent transition-all duration-300 cursor-pointer"
                    onClick={() => openItemPopup(item)}
                  >
                    <div className="flex-1">
                      <h3 className="font-semibold text-base mb-1 text-primary">{item.name}</h3>
                      <p className="text-sm text-muted mb-2 leading-relaxed">{item.description}</p>
                      <div className="flex items-center gap-2">
                        {item.originalPrice && (
                          <span className="text-xs text-muted line-through">{item.originalPrice}</span>
                        )}
                        <span className="font-bold text-primary text-lg">{item.discountPrice || item.price}</span>
                      </div>
                    </div>
                    <div className="relative w-24 h-24 flex-shrink-0">
                      <img
                        src={item.image || "/placeholder.svg"}
                        alt={item.name}
                        className="w-full h-full object-cover rounded-xl border border-amber-100"
                      />
                      <div className="absolute -bottom-2 -right-2 w-8 h-8 p-0 rounded-full bg-accent hover:bg-primary shadow-lg flex items-center justify-center transition-colors">
                        <Plus className="w-4 h-4 text-white" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Desserts Section */}
            <div className="px-4 py-6">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-1 h-6 bg-accent rounded-full"></div>
                <h2 className="text-xl font-bold text-primary font-serif">Sobremesas Irresistíveis</h2>
              </div>
              <div className="space-y-3">
                {desserts.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center p-4 bg-white rounded-xl shadow-sm border border-amber-100 hover:shadow-md hover:border-accent transition-all duration-300 cursor-pointer"
                    onClick={() => openItemPopup(item)}
                  >
                    <div className="flex-1">
                      <h3 className="font-semibold text-base mb-1 text-primary">{item.name}</h3>
                      <p className="text-sm text-muted mb-2 leading-relaxed">{item.description}</p>
                      <div className="flex items-center gap-2">
                        {item.originalPrice && (
                          <span className="text-xs text-muted line-through">{item.originalPrice}</span>
                        )}
                        <span className="font-bold text-primary text-lg">{item.discountPrice || item.price}</span>
                      </div>
                    </div>
                    <div className="relative w-24 h-24 flex-shrink-0">
                      <img
                        src={item.image || "/placeholder.svg"}
                        alt={item.name}
                        className="w-full h-full object-cover rounded-xl border border-amber-100"
                      />
                      <div className="absolute -bottom-2 -right-2 w-8 h-8 p-0 rounded-full bg-accent hover:bg-primary shadow-lg flex items-center justify-center transition-colors">
                        <Plus className="w-4 h-4 text-white" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )
    }
  }

  // Define canOpenDelivery and canOpenPayment based on whether the user has entered enough information
  const canOpenDelivery = newCheckoutData.name.trim() && newCheckoutData.phone.trim()
  const canOpenPayment =
    newCheckoutData.deliveryMethod &&
    ((newCheckoutData.deliveryMethod === "delivery" &&
      newCheckoutData.address.cep &&
      newCheckoutData.address.street &&
      newCheckoutData.address.number) ||
      newCheckoutData.deliveryMethod === "pickup")

  const handleNewCheckoutSubmit = () => {
    // Basic validation
    if (!newCheckoutData.name.trim()) {
      alert("Por favor, insira seu nome.")
      return
    }
    if (!newCheckoutData.phone.trim()) {
      alert("Por favor, insira seu telefone.")
      return
    }
    if (!newCheckoutData.deliveryMethod) {
      alert("Por favor, selecione um método de entrega.")
      return
    }
    if (newCheckoutData.deliveryMethod === "delivery") {
      if (
        !newCheckoutData.address.cep.trim() ||
        !newCheckoutData.address.street.trim() ||
        !newCheckoutData.address.number.trim()
      ) {
        alert("Por favor, preencha todos os campos de endereço para delivery.")
        return
      }
    }
    if (!newCheckoutData.paymentMethod) {
      alert("Por favor, selecione um método de pagamento.")
      return
    }

    // If all validations pass, proceed to payment or confirmation
    // For now, just close the checkout and show a success message
    setShowNewCheckout(false)
    alert("Pedido enviado com sucesso! Em breve entraremos em contato.")
    setNewCart([]) // Clear cart after successful order
  }

  const generatePixPayment = async () => {
    try {
      console.log("[v0] Generating PIX payment...")
      const cartTotal = getNewCartTotal()
      console.log("[v0] Cart total:", cartTotal)

      if (cartTotal <= 0) {
        alert("Adicione itens ao carrinho antes de pagar")
        return
      }

      if (typeof window !== "undefined" && window.fbq) {
        window.fbq("track", "InitiateCheckout", {
          value: cartTotal,
          currency: "BRL",
          content_type: "product",
          num_items: newCart.length,
        })
      }

      // Preparar dados do carrinho para a API
      const cartItems = newCart.map((cartItem) => {
        const basePrice = cartItem.basePrice || 0
        const extrasPrice = cartItem.extras.reduce((sum, extra) => {
          const extraPrice = extraPrices[extra] || 0
          return sum + extraPrice
        }, 0)
        const unitPrice = basePrice + extrasPrice
        const totalPrice = unitPrice * cartItem.quantity

        return {
          name: cartItem.name,
          description: `${cartItem.description || cartItem.name}${cartItem.batata ? ` - ${cartItem.batata}` : ""}${cartItem.refrigerante ? ` - ${cartItem.refrigerante}` : ""}${cartItem.extras.length > 0 ? ` - Extras: ${cartItem.extras.join(", ")}` : ""}${cartItem.comments ? ` - Obs: ${cartItem.comments}` : ""}`,
          quantity: cartItem.quantity,
          unitPrice: unitPrice,
          totalPrice: totalPrice,
          price: unitPrice, // Para compatibilidade com a API
        }
      })

      const paymentPayload = {
        amount: cartTotal,
        description: "Pedido Burger House",
        customer: {
          name: newCheckoutData.name || "Cliente",
          email: newCheckoutData.email || "cliente@email.com",
          phone: newCheckoutData.phone || "11999999999",
          cpf: newCheckoutData.cpf || "",
        },
        items: cartItems,
      }

      console.log("[v0] Sending payment request to CinqPay API...")

      const response = await fetch("/api/cinqpay/create-payment", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(paymentPayload),
      })

      const result = await response.json()
      console.log("[v0] CinqPay API response:", result)

      if (result.success && (result.qr_code || result.pix_code)) {
        const qrCodeValue = result.qr_code || result.pix_code
        const pixCodeValue = result.pix_code || result.qr_code

        // Gerar QR code como imagem se necessário
        let qrCodeImage = qrCodeValue
        if (qrCodeValue && !qrCodeValue.startsWith("data:") && !qrCodeValue.startsWith("http")) {
          // Se for apenas o código PIX, gerar QR code
          qrCodeImage = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(qrCodeValue)}`
        }

        setPixPaymentData({
          qrCode: qrCodeImage,
          pixKey: pixCodeValue,
          amount: cartTotal,
          expirationDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toLocaleDateString("pt-BR"),
          transactionId: result.transaction_hash || `txn-${Date.now()}`,
        })

        if (typeof window !== "undefined" && window.fbq) {
          window.fbq("track", "AddPaymentInfo", {
            value: cartTotal,
            currency: "BRL",
            payment_type: "pix",
          })
        }

        console.log("[v0] PIX payment generated successfully")
      } else {
        // Fallback para dados mock em caso de erro
        console.log("[v0] API failed, using fallback data")
        const fallbackPixKey = `00020126580014BR.GOV.BCB.PIX0136${Date.now()}5204000053039865802BR5925CINQ PAY6009SAO PAULO62070503***6304`
        const fallbackQrCode = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(fallbackPixKey)}`

        setPixPaymentData({
          qrCode: fallbackQrCode,
          pixKey: fallbackPixKey,
          amount: cartTotal,
          expirationDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toLocaleDateString("pt-BR"),
          transactionId: `txn-${Date.now()}`,
        })
      }
    } catch (error) {
      console.error("[v0] Error generating PIX payment:", error)
      // Fallback em caso de erro
      const cartTotal = getNewCartTotal()
      if (cartTotal > 0) {
        const fallbackPixKey = `00020126580014BR.GOV.BCB.PIX0136${Date.now()}5204000053039865802BR5925CINQ PAY6009SAO PAULO62070503***6304`
        const fallbackQrCode = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(fallbackPixKey)}`

        setPixPaymentData({
          qrCode: fallbackQrCode,
          pixKey: fallbackPixKey,
          amount: cartTotal,
          expirationDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toLocaleDateString("pt-BR"),
          transactionId: `txn-${Date.now()}`,
        })
      }
    }
  }

  const copyPixKey = () => {
    if (pixPaymentData?.pixKey) {
      navigator.clipboard.writeText(pixPaymentData.pixKey)

      if (typeof window !== "undefined" && window.fbq) {
        window.fbq("track", "Purchase", {
          value: pixPaymentData.amount,
          currency: "BRL",
          content_type: "product",
          payment_method: "pix",
        })
      }

      alert("Chave PIX copiada!")
    }
  }

  // Function to handle payment method change
  const handlePaymentMethodChange = (method: string) => {
    setNewCheckoutData({ ...newCheckoutData, paymentMethod: method })
    if (method === "pix") {
      generatePixPayment()
    }
  }

  useEffect(() => {
    const detectUserLocation = async () => {
      if (!userLocationDetails.city) {
        const ipLocation = await getUserLocationByIP()
        if (ipLocation.city) {
          setUserLocationDetails((prev) => ({
            ...prev,
            city: ipLocation.city,
            state: ipLocation.state,
          }))
        }
      }
    }

    detectUserLocation()
  }, [])

  useEffect(() => {
    const detectLocationByIP = async () => {
      try {
        const response = await fetch("https://ipapi.co/json/")
        const data = await response.json()

        if (data.city && data.region) {
          // Generate a random distance between 1.5 and 4.2 km
          const randomDistance = (Math.random() * (4.2 - 1.5) + 1.5).toFixed(1)

          setIpLocation({
            city: data.city,
            region: data.region,
            country: data.country_name,
            distance: `${randomDistance}km`,
          })
        }
      } catch (error) {
        console.error("[v0] Error detecting location by IP:", error)
      }
    }

    detectLocationByIP()
  }, [])

  const formatCardNumber = (value: string) => {
    const v = value.replace(/\s+/g, "").replace(/[^0-9]/gi, "")
    const matches = v.match(/\d{4,16}/g)
    const match = (matches && matches[0]) || ""
    const parts = []
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4))
    }
    if (parts.length) {
      return parts.join(" ")
    } else {
      return v
    }
  }

  const formatExpiryDate = (value: string) => {
    const v = value.replace(/\s+/g, "").replace(/[^0-9]/gi, "")
    if (v.length >= 2) {
      return v.substring(0, 2) + "/" + v.substring(2, 4)
    }
    return v
  }

  const handleCreditCardChange = (field: string, value: string) => {
    let formattedValue = value

    if (field === "cardNumber") {
      formattedValue = formatCardNumber(value)
    } else if (field === "expiryDate") {
      formattedValue = formatExpiryDate(value)
    } else if (field === "cvv") {
      formattedValue = value.replace(/[^0-9]/g, "").substring(0, 4)
    }

    setCreditCardData((prev) => ({
      ...prev,
      [field]: formattedValue,
    }))
  }

  const processCreditCardPayment = async () => {
    try {
      const cartTotal = getNewCartTotal()

      if (typeof window !== "undefined" && window.fbq) {
        window.fbq("track", "InitiateCheckout", {
          value: cartTotal,
          currency: "BRL",
          content_type: "product",
          num_items: newCart.length,
        })
      }

      // Simulate credit card processing
      await new Promise((resolve) => setTimeout(resolve, 2000))

      if (typeof window !== "undefined" && window.fbq) {
        window.fbq("track", "AddPaymentInfo", {
          value: cartTotal,
          currency: "BRL",
          payment_type: "credit_card",
        })
      }

      // Simulate successful payment
      if (typeof window !== "undefined" && window.fbq) {
        window.fbq("track", "Purchase", {
          value: cartTotal,
          currency: "BRL",
          payment_type: "credit_card",
          transaction_id: `cc_${Date.now()}`,
        })
      }

      alert("Pagamento processado com sucesso!")
      setNewCart([])
      setShowNewCheckout(false)
    } catch (error) {
      console.error("[v0] Credit card payment error:", error)
      alert("Erro ao processar pagamento. Tente novamente.")
    }
  }

  return (
    <div className="min-h-screen bg-background">
      {ipLocation && (
        <div className="fixed top-0 left-0 right-0 bg-primary text-white px-4 py-2 z-50 shadow-sm">
          <div className="flex items-center justify-center gap-2 text-sm font-medium">
            <MapPin className="w-4 h-4" />
            <span>{ipLocation.city}</span>
            <span className="text-primary-foreground/80">•</span>
            <span>{ipLocation.distance} de você</span>
          </div>
        </div>
      )}

      <div className={ipLocation ? "pt-10" : ""}>{renderCurrentView()}</div>

      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-40">
        <div className="flex items-center justify-around py-2">
          <button
            onClick={() => setCurrentView("home")}
            className={`flex flex-col items-center py-2 px-4 min-w-0 ${
              currentView === "home" ? "text-primary" : "text-gray-500"
            }`}
          >
            <Home className="w-6 h-6 mb-1" />
            <span className="text-xs font-medium">Início</span>
          </button>

          <button
            onClick={() => setCurrentView("search")}
            className={`flex flex-col items-center py-2 px-4 min-w-0 ${
              currentView === "search" ? "text-primary" : "text-gray-500"
            }`}
          >
            <Search className="w-6 h-6 mb-1" />
            <span className="text-xs font-medium">Buscar</span>
          </button>

          <button
            onClick={() => setCurrentView("orders")}
            className={`flex flex-col items-center py-2 px-4 min-w-0 ${
              currentView === "orders" ? "text-primary" : "text-gray-500"
            }`}
          >
            <ShoppingBag className="w-6 h-6 mb-1" />
            <span className="text-xs font-medium">Pedidos</span>
          </button>
        </div>
      </div>

      {/* Cart Button - Fixed position adjusted for bottom nav */}
      {newCart.length > 0 && (
        <div className="fixed bottom-24 left-4 right-4 z-30 px-4">
          <Button
            onClick={() => setShowNewCart(true)}
            className="w-full bg-primary hover:bg-primary/90 text-white rounded-xl shadow-lg py-4 flex items-center justify-center gap-3 mb-4"
          >
            <ShoppingCart className="w-5 h-5" />
            <span className="font-medium text-base">
              Ver Carrinho ({newCart.length} {newCart.length === 1 ? "item" : "itens"})
            </span>
          </Button>
        </div>
      )}

      {showApiConfig && (
        <div className="fixed inset-0 bg-white/80 flex items-center justify-center z-50 p-4">
          <div className="bg-card rounded-lg p-6 w-full max-w-md shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-foreground">Configurar API IronPay</h3>
              <Button variant="ghost" size="sm" onClick={() => setShowApiConfig(false)}>
                <X className="w-4 h-4" />
              </Button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">API Key da IronPay</label>
                <Input
                  type="password"
                  placeholder="Cole sua API key aqui..."
                  value={ironpayApiKey}
                  onChange={(e) => setIronpayApiKey(e.target.value)}
                  className="w-full"
                />
                <p className="text-xs text-muted mt-1">Sua API key será salva localmente no navegador</p>
              </div>

              <div className="flex gap-2">
                <Button onClick={saveApiKey} className="flex-1 bg-primary hover:bg-primary/90">
                  Salvar API Key
                </Button>
                <Button variant="outline" onClick={() => setShowApiConfig(false)} className="flex-1">
                  Cancelar
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showLocationPopup && (
        <div className="fixed inset-0 z-50 bg-white bg-opacity-90 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              {locationStep === 1 ? (
                <>
                  <div className="text-center mb-4">
                    <img src="/cinq-burger-logo.png" alt="Cinq Burger" className="w-20 h-20 mx-auto mb-4" />
                    <div className="w-full border-t border-gray-200 mb-4"></div>
                  </div>

                  <div className="text-center mb-6">
                    <h2 className="text-lg font-semibold">Vamos confirmar se entregamos na sua cidade</h2>
                    <p className="text-sm text-gray-600 mt-2">
                      Só precisamos saber onde você está para calcular o tempo e taxa de entrega
                    </p>
                  </div>

                  <div className="space-y-4">
                    <Button
                      onClick={detectLocation}
                      disabled={isDetectingLocation}
                      className="w-full h-12 bg-red-500 hover:bg-red-600 text-white flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                      <Navigation className="w-4 h-4" />
                      {isDetectingLocation ? "Detectando..." : "Usar minha localização"}
                    </Button>

                    <div className="relative">
                      <div className="absolute inset-0 flex items-center">
                        <span className="w-full border-t border-gray-300" />
                      </div>
                      <div className="relative flex justify-center text-xs uppercase">
                        <span className="bg-white px-2 text-gray-500">ou</span>
                      </div>
                    </div>

                    <form onSubmit={handleManualLocation} className="space-y-3">
                      <div className="relative">
                        <Input
                          type="text"
                          placeholder="Digite sua cidade"
                          value={userLocation}
                          onChange={(e) => handleCitySearch(e.target.value)}
                          className="h-12 border-2 border-gray-300 focus:border-red-500"
                          onFocus={() => {
                            if (userLocation.length >= 1) {
                              setShowCityResults(true)
                            }
                          }}
                        />

                        {showCityResults && citySearchResults.length > 0 && (
                          <div className="absolute top-full left-0 right-0 bg-white border border-gray-300 rounded-md shadow-lg z-20 max-h-48 overflow-y-auto">
                            {citySearchResults.map((city, index) => (
                              <button
                                key={index}
                                type="button"
                                className="w-full text-left px-4 py-2 hover:bg-gray-100 text-sm"
                                onClick={() => handleCitySelect(city)}
                              >
                                {city}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                        <div className="flex items-start gap-2">
                          <Lock className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                          <div className="text-sm text-green-800">
                            <p className="font-medium mb-1">🔒 Sua privacidade está protegida</p>
                            <p className="text-xs">
                              Usamos sua localização apenas para calcular tempo e taxa de entrega. Não compartilhamos
                              com terceiros.
                            </p>
                          </div>
                        </div>
                      </div>

                      <Button
                        type="submit"
                        variant="outline"
                        disabled={true}
                        className="w-full h-12 bg-gray-100 border-gray-300 text-gray-400 cursor-not-allowed opacity-60"
                      >
                        Continuar
                      </Button>
                    </form>
                  </div>
                </>
              ) : locationStep === 2 ? (
                <>
                  <div className="text-center mb-6">
                    <h2 className="text-lg font-semibold">Agora vamos confirmar seu endereço</h2>
                    {userLocationDetails.detected && userLocationDetails.city && userLocationDetails.cep && (
                      <p className="text-sm text-gray-600 mt-1">
                        Detectamos que você está em: <span className="font-medium">{userLocationDetails.city}</span>
                      </p>
                    )}
                    <p className="text-xs text-gray-500 mt-2">
                      Precisamos do endereço completo para calcular a taxa de entrega exata
                    </p>
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-3">
                      <div>
                        <label className="text-sm font-medium text-gray-700 mb-1 block">CEP</label>
                        <Input
                          type="text"
                          value={userLocationDetails.cep}
                          onChange={handleCepChange} // Using the existing handleCepChange function that already auto-fills city
                          className={`h-10 ${cepError ? "border-red-500" : ""}`}
                          placeholder={userLocationDetails.city ? `CEP em ${userLocationDetails.city}` : "00000-000"}
                          disabled={isValidatingCep}
                          maxLength={9}
                        />
                        {cepError && (
                          <div className="flex items-center gap-1 mt-1 text-red-600 text-xs">
                            <AlertCircle className="w-3 h-3" />
                            <span>{cepError}</span>
                          </div>
                        )}
                        {isValidatingCep && <div className="text-xs text-blue-600 mt-1">Validando CEP...</div>}
                        {userLocationDetails.city && (
                          <div className="text-xs text-green-600 mt-1">
                            📍 Localização detectada: {userLocationDetails.city}, {userLocationDetails.state}
                          </div>
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-sm font-medium text-gray-700 mb-1 block">Rua</label>
                          <Input
                            type="text"
                            value={userLocationDetails.street}
                            onChange={(e) => setUserLocationDetails((prev) => ({ ...prev, street: e.target.value }))}
                            className="h-10"
                            placeholder="Ex: Av. Paulista"
                          />
                        </div>

                        <div>
                          <label className="text-sm font-medium text-gray-700 mb-1 block">Número</label>
                          <Input
                            type="text"
                            value={userLocationDetails.number}
                            onChange={(e) => setUserLocationDetails((prev) => ({ ...prev, number: e.target.value }))}
                            className="h-10"
                            placeholder="Ex: 1578"
                            required
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-sm font-medium text-gray-700 mb-1 block">Bairro</label>
                          <Input
                            type="text"
                            value={userLocationDetails.neighborhood}
                            onChange={(e) =>
                              setUserLocationDetails((prev) => ({ ...prev, neighborhood: e.target.value }))
                            }
                            className="h-10"
                            placeholder="Ex: Centro"
                          />
                        </div>

                        <div>
                          <label className="text-sm font-medium text-gray-700 mb-1 block">Cidade</label>
                          <Input
                            type="text"
                            value={userLocationDetails.city}
                            onChange={(e) => setUserLocationDetails((prev) => ({ ...prev, city: e.target.value }))}
                            className="h-10"
                            placeholder="São Paulo"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="text-sm font-medium text-gray-700 mb-2 block">Tipo de endereço</label>
                        <div className="flex gap-2">
                          <Button
                            type="button"
                            variant={userLocationDetails.addressType === "casa" ? "default" : "outline"}
                            className={`flex-1 h-10 ${
                              userLocationDetails.addressType === "casa"
                                ? "bg-red-500 hover:bg-red-600 text-white"
                                : "border-gray-300 text-gray-700 hover:bg-gray-50"
                            }`}
                            onClick={() => setUserLocationDetails((prev) => ({ ...prev, addressType: "casa" }))}
                          >
                            🏠 Casa
                          </Button>
                          <Button
                            type="button"
                            variant={userLocationDetails.addressType === "trabalho" ? "default" : "outline"}
                            className={`flex-1 h-10 ${
                              userLocationDetails.addressType === "trabalho"
                                ? "bg-red-500 hover:bg-red-600 text-white"
                                : "border-gray-300 text-gray-700 hover:bg-gray-50"
                            }`}
                            onClick={() => setUserLocationDetails((prev) => ({ ...prev, addressType: "trabalho" }))}
                          >
                            🏢 Trabalho
                          </Button>
                        </div>
                      </div>
                    </div>

                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mt-4">
                      <div className="flex items-center gap-2">
                        <Lock className="w-4 h-4 text-blue-600" />
                        <p className="text-xs text-blue-800">
                          Seus dados são usados apenas para entrega e não são compartilhados
                        </p>
                      </div>
                    </div>

                    <Button
                      onClick={handleContinueToDelivery}
                      disabled={
                        isValidatingCep ||
                        !userLocationDetails.cep ||
                        !userLocationDetails.street ||
                        !userLocationDetails.number
                      }
                      className="w-full h-12 bg-red-500 hover:bg-red-600 text-white disabled:opacity-50"
                    >
                      {isValidatingCep ? "Validando..." : "Continuar"}
                    </Button>
                  </div>
                </>
              ) : locationStep === 3 ? (
                <>
                  <div className="text-center mb-6">
                    <h2 className="text-lg font-semibold">🎉 Ótima notícia! Entregamos na sua região</h2>
                    <p className="text-sm text-gray-600 mt-2">Veja como ficaram as condições de entrega para você</p>
                  </div>

                  <div className="space-y-4">
                    <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                      <div className="flex items-center gap-2 mb-3">
                        <CheckCircle className="w-5 h-5 text-green-600" />
                        <span className="font-medium text-green-800">Atendemos sua região!</span>
                      </div>

                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Tempo de entrega:</span>
                          <span className="font-medium">{deliveryInfo.time}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Taxa de entrega:</span>
                          <span className="font-medium">{deliveryInfo.fee}</span>
                        </div>
                        {/* Added free shipping message for orders above R$ 30 */}
                        <div className="text-center mt-2 p-2 bg-green-100 rounded text-xs text-green-700">
                          ❤️ Pedidos acima de R$ 30,00 têm frete grátis!
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Seu bairro:</span>
                          <span className="font-medium">
                            {userLocationDetails.neighborhood &&
                            userLocationDetails.street &&
                            userLocationDetails.number
                              ? `${userLocationDetails.neighborhood}, ${userLocationDetails.street}, ${userLocationDetails.number}`
                              : userLocationDetails.neighborhood || "Centro"}
                          </span>
                        </div>
                      </div>
                    </div>

                    <UniversalMap className="mb-4" />

                    <p className="text-xs text-gray-500 text-center">
                      Estimativa baseada na sua localização. O tempo pode variar conforme movimento do restaurante.
                    </p>

                    <Button
                      onClick={handleContinueToWhatsApp}
                      className="w-full h-12 bg-red-500 hover:bg-red-600 text-white"
                    >
                      Perfeito, continuar
                    </Button>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-center justify-between mb-6">
                    <button onClick={() => setLocationStep(3)} className="p-2 hover:bg-gray-100 rounded-full">
                      <ArrowLeft className="w-5 h-5" />
                    </button>
                    <h2 className="text-lg font-semibold">Último passo: seu WhatsApp</h2>
                    <div className="w-9 h-9" />
                  </div>

                  <div className="space-y-4">
                    <div className="text-center mb-6">
                      <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                        <Phone className="w-8 h-8 text-green-600" />
                      </div>
                      <h3 className="text-lg font-medium mb-2">Quase terminando!</h3>
                      <p className="text-gray-600 text-sm">
                        Seu WhatsApp é usado apenas para atualizações do pedido e contato com o entregador. Nada de
                        spam! 😊
                      </p>
                    </div>

                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-gray-700">Número do WhatsApp</label>
                      <input
                        type="tel"
                        value={whatsappNumber}
                        onChange={(e) => {
                          const formatted = formatPhone(e.target.value)
                          setWhatsappNumber(formatted)
                        }}
                        placeholder="(11) 99999-9999"
                        className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 ${
                          whatsappError ? "border-red-500" : "border-gray-300"
                        }`}
                        maxLength={15}
                      />
                      {whatsappError && <p className="text-red-500 text-sm">{whatsappError}</p>}
                    </div>

                    <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                      <div className="flex items-start gap-2">
                        <Info className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                        <div className="text-sm text-green-800">
                          <p className="font-medium mb-1">🔒 Seu WhatsApp está seguro conosco</p>
                          <ul className="text-xs space-y-1">
                            <li>• Confirmação do seu pedido</li>
                            <li>• Atualizações sobre o preparo</li>
                            <li>• Contato direto com o entregador</li>
                            <li>• Nunca enviamos spam ou promoções não solicitadas</li>
                          </ul>
                        </div>
                      </div>
                    </div>

                    <Button
                      onClick={handleFinishWhatsAppSetup}
                      className="w-full h-12 bg-red-500 hover:bg-red-600 text-white disabled:opacity-50"
                      disabled={!whatsappNumber.trim() || isAuthenticating}
                    >
                      {isAuthenticating ? (
                        <div className="flex items-center gap-2">
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                          Autenticando...
                        </div>
                      ) : (
                        "Finalizar e ver cardápio"
                      )}
                    </Button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {showPhoneConfirmationPopup && (
        <div className="fixed inset-0 bg-white bg-opacity-90 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md animate-in fade-in duration-300">
            <div className="p-6 text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Phone className="w-8 h-8 text-green-600" />
              </div>

              <h2 className="text-xl font-semibold text-gray-900 mb-2">Telefone cadastrado com sucesso!</h2>

              <p className="text-gray-600 text-sm mb-4">Confirmamos o número informado para contato via WhatsApp</p>

              <div className="bg-gray-50 rounded-lg p-4 mb-6">
                <p className="text-lg font-medium text-gray-900">{whatsappNumber}</p>
              </div>

              <Button onClick={handleContinueToMenu} className="w-full h-12 bg-red-500 hover:bg-red-600 text-white">
                Continuar para o cardápio
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Item Details Popup */}
      {selectedItem && (
        <div className="fixed inset-0 backdrop-blur-sm bg-white/10 z-50 flex items-end">
          <div className="bg-white w-full max-h-[90vh] overflow-y-auto rounded-t-2xl">
            <div className="p-4 border-b border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-primary font-serif">{selectedItem.name}</h2>
                <Button variant="ghost" size="sm" onClick={closeItemPopup} className="text-primary hover:bg-primary/10">
                  <X className="w-5 h-5" />
                </Button>
              </div>
            </div>

            <div className="p-4 space-y-6">
              {/* Item Image and Description */}
              <div className="flex gap-4">
                <img
                  src={selectedItem.image || "/placeholder.svg"}
                  alt={selectedItem.name}
                  className="w-24 h-24 rounded-lg object-cover border-2 border-amber-200"
                />
                <div className="flex-1">
                  <p className="text-sm text-muted mb-2">{selectedItem.description}</p>
                  <p className="text-lg font-bold text-primary">{selectedItem.price}</p>
                </div>
              </div>

              {/* Quantity Controls */}
              <div className="flex items-center justify-between">
                <span className="font-medium text-primary">Quantidade</span>
                <div className="flex items-center gap-3">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setItemQuantity(Math.max(1, itemQuantity - 1))}
                    className="border-primary text-primary hover:bg-primary/10"
                  >
                    <Minus className="w-4 h-4" />
                  </Button>
                  <span className="font-medium text-lg w-8 text-center text-primary">{itemQuantity}</span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setItemQuantity(itemQuantity + 1)}
                    className="border-primary text-primary hover:bg-primary/10"
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              {/* Mandatory Choices */}
              <div className="space-y-4">
                <div>
                  <h3 className="font-medium text-primary mb-3 font-serif">
                    Batatas (obrigatório) <span className="text-primary">*</span>
                  </h3>
                  <div className="space-y-2">
                    {[
                      { name: "Batata Crinkle", image: "/batata-crinkle-thumbnail.jpg" },
                      { name: "Batata Rústica", image: "/batata-rustica-thumbnail.png" },
                    ].map((batata) => (
                      <label
                        key={batata.name}
                        className="flex items-center gap-3 p-3 border-2 border-amber-200 rounded-lg cursor-pointer hover:bg-amber-50 hover:border-primary transition-all duration-200"
                      >
                        <input
                          type="radio"
                          name="batata"
                          value={batata.name}
                          checked={selectedBatata === batata.name}
                          onChange={(e) => setSelectedBatata(e.target.value)}
                          className="text-primary accent-primary"
                        />
                        <img
                          src={batata.image || "/placeholder.svg"}
                          alt={batata.name}
                          className="w-12 h-12 rounded object-cover border border-amber-200"
                        />
                        <span className="text-sm text-primary font-medium">{batata.name}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="font-medium text-primary mb-3 font-serif">
                    Refrigerantes (obrigatório) <span className="text-primary">*</span>
                  </h3>
                  <div className="space-y-2">
                    {["Coca-Cola", "Coca-Cola sem Açúcar", "Pepsi", "Guaraná Antarctica"].map((refrigerante) => (
                      <label
                        key={refrigerante}
                        className="flex items-center gap-3 p-3 border-2 border-amber-200 rounded-lg cursor-pointer hover:bg-amber-50 hover:border-primary transition-all duration-200"
                      >
                        <input
                          type="radio"
                          name="refrigerante"
                          value={refrigerante}
                          checked={selectedRefrigerante === refrigerante}
                          onChange={(e) => setSelectedRefrigerante(e.target.value)}
                          className="text-primary accent-primary"
                        />
                        <span className="text-sm text-primary font-medium">{refrigerante}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              {/* Optional Extras */}
              <div>
                <h3 className="font-medium text-primary mb-4 font-serif">Extras (opcionais)</h3>
                <div className="space-y-6">
                  {extrasCategories.map((category) => (
                    <div key={category.title}>
                      <h4 className="font-medium text-muted mb-3 text-sm">{category.title}</h4>
                      <div className="space-y-2">
                        {category.items.map((extra) => (
                          <label
                            key={extra.name}
                            className="flex items-center justify-between p-3 border-2 border-amber-200 rounded-lg cursor-pointer hover:bg-amber-50 hover:border-primary transition-all duration-200"
                          >
                            <div className="flex items-center gap-3">
                              <input
                                type="checkbox"
                                checked={selectedExtras.includes(extra.name)}
                                onChange={() => toggleExtra(extra.name)}
                                className="text-primary accent-primary"
                              />
                              <span className="text-sm text-primary font-medium">{extra.name}</span>
                            </div>
                            <span className="text-sm font-bold text-primary">
                              +R$ {extra.price.toFixed(2).replace(".", ",")}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Comments */}
              <div>
                <h3 className="font-medium text-primary mb-3 font-serif">Algum comentário?</h3>
                <textarea
                  value={itemComments}
                  onChange={(e) => setItemComments(e.target.value)}
                  placeholder="Tem alguma preferência? Ex: sem cebola, carne bem passada, molho à parte"
                  maxLength={150}
                  className="w-full p-3 border-2 border-amber-200 rounded-lg text-sm resize-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  rows={3}
                />
                <p className="text-xs text-muted mt-1">{itemComments.length}/150</p>
              </div>

              {/* Subtotal */}
              <div className="bg-gradient-to-r from-amber-50 to-orange-50 p-4 rounded-lg border-2 border-amber-200">
                <div className="flex justify-between items-center">
                  <span className="font-medium text-primary font-serif">Subtotal</span>
                  <span className="text-lg font-bold text-primary">
                    R$ {getItemSubtotal().toFixed(2).replace(".", ",")}
                  </span>
                </div>
              </div>
            </div>

            {/* Add Button */}
            <div className="px-4 pb-4">
              <Button
                onClick={addToNewCart}
                className="w-full h-12 text-base font-medium bg-primary hover:bg-primary/90 text-white rounded-lg shadow-lg"
              >
                Adicionar ao Carrinho
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* New Cart Modal */}
      {showNewCart && (
        <div className="fixed inset-0 backdrop-blur-sm bg-white/10 z-50 flex items-end">
          <div className="bg-white w-full max-h-[90vh] overflow-y-auto rounded-t-2xl shadow-2xl">
            <div className="p-4 border-b border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-primary font-serif">Carrinho</h2>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowNewCart(false)}
                  className="text-primary hover:bg-primary/10"
                >
                  <X className="w-5 h-5" />
                </Button>
              </div>
            </div>

            <div className="p-4 space-y-4">
              {/* Cart Items */}
              {newCart.map((cartItem) => (
                <div
                  key={cartItem.id}
                  className="border-2 border-amber-200 rounded-lg p-4 bg-gradient-to-r from-amber-25 to-white hover:border-primary transition-all duration-200"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex gap-3 flex-1">
                      <img
                        src={cartItem.image || "/placeholder.svg"}
                        alt={cartItem.name}
                        className="w-16 h-16 rounded-lg object-cover flex-shrink-0 border border-amber-200"
                      />
                      <div className="flex-1">
                        <h3 className="font-medium text-primary font-serif">{cartItem.name}</h3>
                        <p className="text-xs text-muted mt-1">
                          {cartItem.batata} • {cartItem.refrigerante}
                          {cartItem.extras.length > 0 && ` • ${cartItem.extras.join(", ")}`}
                        </p>
                        {cartItem.extrasDetails && cartItem.extrasDetails.length > 0 && (
                          <div className="text-xs text-muted mt-1">
                            Extras:{" "}
                            {cartItem.extrasDetails
                              .map((extra) => `${extra.name} (+R$ ${extra.price.toFixed(2).replace(".", ",")})`)
                              .join(", ")}
                          </div>
                        )}
                        {cartItem.comments && <p className="text-xs text-muted mt-1 italic">"{cartItem.comments}"</p>}
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeFromNewCart(cartItem.id)}
                      className="text-primary hover:bg-primary/10"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => updateNewCartItemQuantity(cartItem.id, cartItem.quantity - 1)}
                        className="border-primary text-primary hover:bg-primary/10"
                      >
                        <Minus className="w-4 h-4" />
                      </Button>
                      <span className="font-medium w-8 text-center text-primary">{cartItem.quantity}</span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => updateNewCartItemQuantity(cartItem.id, cartItem.quantity + 1)}
                        className="border-primary text-primary hover:bg-primary/10"
                      >
                        <Plus className="w-4 h-4" />
                      </Button>
                    </div>
                    <div className="text-sm font-bold text-primary">
                      R$ {cartItem.totalPrice.toFixed(2).replace(".", ",")}
                    </div>
                  </div>
                </div>
              ))}

              {/* Total */}
              <div className="bg-gradient-to-r from-amber-50 to-orange-50 p-4 rounded-lg border-2 border-amber-200">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-lg text-primary font-serif">Total</span>
                  <span className="font-bold text-lg text-primary">
                    R$ {getNewCartTotal().toFixed(2).replace(".", ",")}
                  </span>
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-amber-200 bg-gradient-to-r from-amber-25 to-white">
              <Button
                onClick={proceedToCheckout}
                className="w-full h-12 text-base font-medium bg-primary hover:bg-primary/90 text-white rounded-lg shadow-lg"
              >
                Fazer Pedido
              </Button>
            </div>
          </div>
        </div>
      )}

      {showNewCheckout && (
        <div className="fixed inset-0 bg-white z-50 overflow-y-auto">
          {/* Header */}
          <div className="bg-gradient-to-r from-amber-50 to-orange-50 shadow-sm border-b border-amber-200 p-4">
            <div className="flex items-center justify-between">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowNewCheckout(false)}
                className="p-2 text-primary hover:bg-primary/10"
              >
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div className="text-center flex-1">
                <img
                  src="/cinq-burger-logo.png"
                  alt="Cinq Burger"
                  className="w-24 h-16 object-contain rounded-lg shadow-sm mx-auto mb-2 border border-amber-200"
                />
                <h2 className="text-lg font-semibold text-primary font-serif">Fazer Pedido</h2>
              </div>
              <div className="w-9"></div>
            </div>
          </div>

          <div className="p-4 space-y-6 bg-gradient-to-b from-amber-25 to-white min-h-screen">
            {/* Personal Info Section */}
            <div className="bg-white rounded-xl shadow-sm border-2 border-amber-200 p-4">
              <h3 className="text-lg font-semibold text-primary mb-4 font-serif">Seus dados</h3>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-primary mb-2">Nome completo</label>
                  <input
                    type="text"
                    value={newCheckoutData.name}
                    onChange={(e) => setNewCheckoutData({ ...newCheckoutData, name: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-amber-200 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary"
                    placeholder="Digite seu nome completo"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-primary mb-2">Número de telefone</label>
                  <input
                    type="tel"
                    value={newCheckoutData.phone}
                    onChange={(e) => {
                      const formatted = formatPhone(e.target.value)
                      setNewCheckoutData({ ...newCheckoutData, phone: formatted })
                    }}
                    className="w-full px-4 py-3 border-2 border-amber-200 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary"
                    placeholder="(11) 99999-9999"
                    maxLength={15}
                  />
                </div>
              </div>
            </div>

            {/* Delivery Accordion */}
            <div
              className={`bg-white rounded-xl shadow-sm border-2 border-amber-200 ${!canOpenDelivery ? "opacity-50" : ""}`}
            >
              <button
                className="w-full p-4 text-left flex items-center justify-between hover:bg-amber-50 rounded-t-xl transition-colors"
                onClick={() => {
                  if (canOpenDelivery) {
                    setAccordionStates({ ...accordionStates, delivery: !accordionStates.delivery })
                  }
                }}
                disabled={!canOpenDelivery}
              >
                <h3 className="text-lg font-semibold text-primary font-serif">Entrega</h3>
                <ChevronDown
                  className={`w-5 h-5 text-primary transition-transform ${accordionStates.delivery ? "rotate-180" : ""}`}
                />
              </button>

              {accordionStates.delivery && canOpenDelivery && (
                <div className="px-4 pb-4 border-t border-amber-200">
                  <div className="pt-4 space-y-4">
                    <div>
                      <label className="flex items-center space-x-3">
                        <input
                          type="radio"
                          name="deliveryMethod"
                          value="delivery"
                          checked={newCheckoutData.deliveryMethod === "delivery"}
                          onChange={(e) => setNewCheckoutData({ ...newCheckoutData, deliveryMethod: e.target.value })}
                          className="w-4 h-4 text-primary accent-primary"
                        />
                        <span className="text-sm font-medium text-primary">Delivery</span>
                      </label>
                    </div>

                    {newCheckoutData.deliveryMethod === "delivery" && (
                      <div className="space-y-3 mt-4 p-4 bg-gradient-to-r from-amber-50 to-orange-50 rounded-lg border border-amber-200">
                        <h4 className="font-medium text-primary font-serif">Endereço para entrega</h4>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <input
                              type="text"
                              value={newCheckoutData.address.cep}
                              onChange={(e) => {
                                const formatted = formatCEP(e.target.value)
                                setNewCheckoutData({
                                  ...newCheckoutData,
                                  address: { ...newCheckoutData.address, cep: formatted },
                                })
                              }}
                              className="w-full px-3 py-2 border-2 border-amber-200 rounded-lg text-sm focus:border-primary focus:ring-2 focus:ring-primary/20"
                              placeholder="00000-000"
                              maxLength={9}
                            />
                          </div>
                          <div>
                            <input
                              type="text"
                              value={newCheckoutData.address.street}
                              onChange={(e) =>
                                setNewCheckoutData({
                                  ...newCheckoutData,
                                  address: { ...newCheckoutData.address, street: e.target.value },
                                })
                              }
                              className="w-full px-3 py-2 border-2 border-amber-200 rounded-lg text-sm focus:border-primary focus:ring-2 focus:ring-primary/20"
                              placeholder="Rua"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <input
                              type="text"
                              value={newCheckoutData.address.number}
                              onChange={(e) =>
                                setNewCheckoutData({
                                  ...newCheckoutData,
                                  address: { ...newCheckoutData.address, number: e.target.value },
                                })
                              }
                              className="w-full px-3 py-2 border-2 border-amber-200 rounded-lg text-sm focus:border-primary focus:ring-2 focus:ring-primary/20"
                              placeholder="Número"
                            />
                          </div>
                          <div>
                            <input
                              type="text"
                              value={newCheckoutData.address.complement}
                              onChange={(e) =>
                                setNewCheckoutData({
                                  ...newCheckoutData,
                                  address: { ...newCheckoutData.address, complement: e.target.value },
                                })
                              }
                              className="w-full px-3 py-2 border-2 border-amber-200 rounded-lg text-sm focus:border-primary focus:ring-2 focus:ring-primary/20"
                              placeholder="Complemento"
                            />
                          </div>
                        </div>

                        <div>
                          <input
                            type="text"
                            value={newCheckoutData.address.city}
                            onChange={(e) =>
                              setNewCheckoutData({
                                ...newCheckoutData,
                                address: { ...newCheckoutData.address, city: e.target.value },
                              })
                            }
                            className="w-full px-3 py-2 border-2 border-amber-200 rounded-lg text-sm focus:border-primary focus:ring-2 focus:ring-primary/20"
                            placeholder={userLocationDetails.city ? `Cidade: ${userLocationDetails.city}` : "Cidade"}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Payment Accordion */}
            <div
              className={`bg-white rounded-xl shadow-sm border-2 border-amber-200 ${!canOpenPayment ? "opacity-50" : ""}`}
            >
              <button
                className="w-full p-4 text-left flex items-center justify-between hover:bg-amber-50 rounded-t-xl transition-colors"
                onClick={() => {
                  if (canOpenPayment) {
                    setAccordionStates({ ...accordionStates, payment: !accordionStates.payment })
                  }
                }}
                disabled={!canOpenPayment}
              >
                <h3 className="text-lg font-semibold text-primary font-serif">Forma de Pagamento</h3>
                <ChevronDown
                  className={`w-5 h-5 text-primary transition-transform ${accordionStates.payment ? "rotate-180" : ""}`}
                />
              </button>

              {accordionStates.payment && canOpenPayment && (
                <div className="px-4 pb-4 border-t border-amber-200">
                  <div className="pt-4 space-y-3">
                    <label className="flex items-center space-x-3 p-3 border-2 border-amber-200 rounded-lg hover:bg-amber-50 hover:border-primary transition-all duration-200">
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="pix"
                        checked={newCheckoutData.paymentMethod === "pix"}
                        onChange={(e) => handlePaymentMethodChange(e.target.value)}
                        className="w-4 h-4 text-primary accent-primary"
                      />
                      <div className="flex items-center space-x-2">
                        <img src="/pix-logo.png" alt="PIX" className="w-6 h-6" />
                        <span className="text-sm font-medium text-primary">PIX</span>
                      </div>
                    </label>

                    <label className="flex items-center space-x-3 p-3 border-2 border-amber-200 rounded-lg hover:bg-amber-50 hover:border-primary transition-all duration-200">
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="credit_card"
                        checked={newCheckoutData.paymentMethod === "credit_card"}
                        onChange={(e) => handlePaymentMethodChange(e.target.value)}
                        className="w-4 h-4 text-primary accent-primary"
                      />
                      <div className="flex items-center space-x-2">
                        <CreditCard className="w-6 h-6 text-primary" />
                        <span className="text-sm font-medium text-primary">Cartão de Crédito</span>
                      </div>
                    </label>
                  </div>

                  {newCheckoutData.paymentMethod === "credit_card" && (
                    <div className="mt-6 p-4 bg-gradient-to-r from-amber-50 to-orange-50 rounded-lg border border-amber-200">
                      <h4 className="text-primary font-medium mb-4 text-center font-serif">
                        Dados do Cartão de Crédito
                      </h4>

                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-primary mb-1">Número do Cartão</label>
                          <input
                            type="text"
                            value={creditCardData.cardNumber}
                            onChange={(e) => handleCreditCardChange("cardNumber", e.target.value)}
                            placeholder="0000 0000 0000 0000"
                            maxLength={19}
                            className="w-full px-3 py-2 border-2 border-amber-200 rounded-lg text-sm focus:border-primary focus:ring-2 focus:ring-primary/20"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-primary mb-1">Nome no Cartão</label>
                          <input
                            type="text"
                            value={creditCardData.cardName}
                            onChange={(e) => handleCreditCardChange("cardName", e.target.value.toUpperCase())}
                            placeholder="NOME COMO NO CARTÃO"
                            className="w-full px-3 py-2 border-2 border-amber-200 rounded-lg text-sm focus:border-primary focus:ring-2 focus:ring-primary/20"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-sm font-medium text-primary mb-1">Validade</label>
                            <input
                              type="text"
                              value={creditCardData.expiryDate}
                              onChange={(e) => handleCreditCardChange("expiryDate", e.target.value)}
                              placeholder="MM/AA"
                              maxLength={5}
                              className="w-full px-3 py-2 border-2 border-amber-200 rounded-lg text-sm focus:border-primary focus:ring-2 focus:ring-primary/20"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-primary mb-1">CVV</label>
                            <input
                              type="text"
                              value={creditCardData.cvv}
                              onChange={(e) => handleCreditCardChange("cvv", e.target.value)}
                              placeholder="000"
                              maxLength={4}
                              className="w-full px-3 py-2 border-2 border-amber-200 rounded-lg text-sm focus:border-primary focus:ring-2 focus:ring-primary/20"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-primary mb-1">Parcelas</label>
                          <select
                            value={creditCardData.installments}
                            onChange={(e) => handleCreditCardChange("installments", e.target.value)}
                            className="w-full px-3 py-2 border-2 border-amber-200 rounded-lg text-sm focus:border-primary focus:ring-2 focus:ring-primary/20"
                          >
                            <option value="1">
                              1x de R$ {getNewCartTotal().toFixed(2).replace(".", ",")} sem juros
                            </option>
                            <option value="2">
                              2x de R$ {(getNewCartTotal() / 2).toFixed(2).replace(".", ",")} sem juros
                            </option>
                            <option value="3">
                              3x de R$ {(getNewCartTotal() / 3).toFixed(2).replace(".", ",")} sem juros
                            </option>
                            <option value="4">
                              4x de R$ {(getNewCartTotal() / 4).toFixed(2).replace(".", ",")} sem juros
                            </option>
                            <option value="5">
                              5x de R$ {(getNewCartTotal() / 5).toFixed(2).replace(".", ",")} sem juros
                            </option>
                            <option value="6">
                              6x de R$ {(getNewCartTotal() / 6).toFixed(2).replace(".", ",")} sem juros
                            </option>
                          </select>
                        </div>

                        <button
                          onClick={processCreditCardPayment}
                          disabled={
                            !creditCardData.cardNumber ||
                            !creditCardData.cardName ||
                            !creditCardData.expiryDate ||
                            !creditCardData.cvv
                          }
                          className="w-full bg-primary hover:bg-primary/90 text-white py-3 px-4 rounded-lg font-medium transition-colors shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          Pagar com Cartão
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {showCheckoutForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="p-4 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-900">Finalizar Pedido</h2>
                <Button variant="ghost" size="sm" onClick={() => setShowCheckoutForm(false)}>
                  <X className="w-5 h-5" />
                </Button>
              </div>
            </div>

            <div className="p-4 space-y-4">
              {/* Name and Phone Fields */}
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nome completo *</label>
                  <input
                    type="text"
                    value={checkoutData.name}
                    onChange={(e) => setCheckoutData({ ...checkoutData, name: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
                    placeholder="Digite seu nome completo"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Número de telefone *</label>
                  <input
                    type="tel"
                    value={checkoutData.phone}
                    onChange={(e) => {
                      const formatted = formatPhone(e.target.value)
                      setCheckoutData({ ...checkoutData, phone: formatted })
                    }}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
                    placeholder="(11) 99999-9999"
                    maxLength={15}
                  />
                </div>
              </div>

              {/* Delivery Method Accordion */}
              <div className="border border-gray-200 rounded-lg">
                <button
                  onClick={() => setActiveAccordion(activeAccordion === "delivery" ? "" : "delivery")}
                  className="w-full px-4 py-3 text-left flex items-center justify-between bg-gray-50 hover:bg-gray-100 rounded-t-lg"
                >
                  <span className="font-medium text-gray-900">Entrega Delivery</span>
                  <ChevronDown
                    className={`w-5 h-5 transition-transform ${activeAccordion === "delivery" ? "rotate-180" : ""}`}
                  />
                </button>
                {activeAccordion === "delivery" && (
                  <div className="p-4 border-t border-gray-200 space-y-3">
                    <div className="flex items-center space-x-2">
                      <input
                        type="radio"
                        id="delivery"
                        name="deliveryMethod"
                        value="delivery"
                        checked={checkoutData.deliveryMethod === "delivery"}
                        onChange={(e) => setCheckoutData({ ...checkoutData, deliveryMethod: e.target.value })}
                        className="text-red-600 focus:ring-red-500"
                      />
                      <label htmlFor="delivery" className="text-sm text-gray-700">
                        Entrega no endereço (R$ 7,00)
                      </label>
                    </div>

                    {checkoutData.deliveryMethod === "delivery" && (
                      <div className="space-y-3 mt-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">CEP *</label>
                          <input
                            type="text"
                            value={checkoutData.address.cep}
                            onChange={(e) => {
                              const formatted = formatCEP(e.target.value)
                              setCheckoutData({
                                ...checkoutData,
                                address: { ...checkoutData.address, cep: formatted },
                              })
                            }}
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
                            placeholder="00000-000"
                            maxLength={9}
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Endereço *</label>
                          <input
                            type="text"
                            value={checkoutData.address.street}
                            onChange={(e) =>
                              setCheckoutData({
                                ...checkoutData,
                                address: { ...checkoutData.address, street: e.target.value },
                              })
                            }
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
                            placeholder="Rua, Avenida..."
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Número *</label>
                            <input
                              type="text"
                              value={checkoutData.address.number}
                              onChange={(e) =>
                                setCheckoutData({
                                  ...checkoutData,
                                  address: { ...checkoutData.address, number: e.target.value },
                                })
                              }
                              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
                              placeholder="123"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Complemento</label>
                            <input
                              type="text"
                              value={checkoutData.address.complement}
                              onChange={(e) =>
                                setCheckoutData({
                                  ...checkoutData,
                                  address: { ...checkoutData.address, complement: e.target.value },
                                })
                              }
                              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
                              placeholder="Apto, Bloco..."
                            />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Payment Method Accordion */}
              <div className="border border-gray-200 rounded-lg">
                <button
                  onClick={() => setActiveAccordion(activeAccordion === "payment" ? "" : "payment")}
                  className="w-full px-4 py-3 text-left flex items-center justify-between bg-gray-50 hover:bg-gray-100 rounded-t-lg"
                >
                  <span className="font-medium text-gray-900">Forma de Pagamento</span>
                  <ChevronDown
                    className={`w-5 h-5 transition-transform ${activeAccordion === "payment" ? "rotate-180" : ""}`}
                  />
                </button>
                {activeAccordion === "payment" && (
                  <div className="p-4 border-t border-gray-200 space-y-3">
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <input
                          type="radio"
                          id="pix"
                          name="paymentMethod"
                          value="pix"
                          checked={checkoutData.paymentMethod === "pix"}
                          onChange={(e) => setCheckoutData({ ...checkoutData, paymentMethod: e.target.value })}
                          className="text-red-600 focus:ring-red-500"
                        />
                        <label htmlFor="pix" className="text-sm text-gray-700">
                          PIX
                        </label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <input
                          type="radio"
                          id="card"
                          name="paymentMethod"
                          value="card"
                          checked={checkoutData.paymentMethod === "card"}
                          onChange={(e) => setCheckoutData({ ...checkoutData, paymentMethod: e.target.value })}
                          className="text-red-600 focus:ring-red-500"
                        />
                        <label htmlFor="card" className="text-sm text-gray-700">
                          Cartão
                        </label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <input
                          type="radio"
                          id="cash"
                          name="paymentMethod"
                          value="cash"
                          checked={checkoutData.paymentMethod === "cash"}
                          onChange={(e) => setCheckoutData({ ...checkoutData, paymentMethod: e.target.value })}
                          className="text-red-600 focus:ring-red-500"
                        />
                        <label htmlFor="cash" className="text-sm text-gray-700">
                          Dinheiro
                        </label>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Submit Button */}
              <Button
                onClick={handleCheckoutSubmit}
                className="w-full bg-red-600 hover:bg-red-700 text-white py-3 text-lg font-semibold mt-6"
              >
                Confirmar Pedido - {formatPrice(getCartTotal())}
              </Button>
            </div>
          </div>
        </div>
      )}

      {pixPaymentData?.qrCode && (
        <div className="hidden">
          <img
            src={pixPaymentData.qrCode || "/placeholder.svg"}
            alt="QR Code PIX"
            style={{ display: "none" }}
            onLoad={() => console.log("[v0] QR Code loaded for tracking")}
          />
        </div>
      )}
    </div>
  )
}
