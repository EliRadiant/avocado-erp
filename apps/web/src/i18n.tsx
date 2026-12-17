import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export type Language = "en" | "es" | "fr";

const translations: Record<Exclude<Language, "en">, Record<string, string>> = {
  es: {
    Language: "Idioma",
    "Afrizola Workspace Management": "Gestión del espacio de trabajo Afrizola",
    "Afrizola avocado logo": "Logotipo de aguacate Afrizola",
    "Workspace Management": "Gestión del espacio de trabajo",
    "FACTORY OPERATIONS": "OPERACIONES DE FÁBRICA",
    "From harvest to ": "De la cosecha al ",
    "high-quality oil.": "aceite de alta calidad.",
    "One workspace to keep every delivery, production run, and quality check connected.":
      "Un espacio de trabajo para conectar cada entrega, producción y control de calidad.",
    "Avocado intake": "Recepción de aguacates",
    "Trace every delivery": "Rastrea cada entrega",
    Production: "Producción",
    "Follow each batch": "Sigue cada lote",
    "Quality control": "Control de calidad",
    "Keep standards visible": "Mantén visibles los estándares",
    "Customer orders": "Pedidos de clientes",
    "Stay on top of demand": "Mantén el control de la demanda",
    "Connected factory workspace": "Espacio de trabajo de fábrica conectado",
    "YOUR FACTORY WORKSPACE": "TU ESPACIO DE TRABAJO DE FÁBRICA",
    "Welcome back": "Te damos la bienvenida",
    "Sign in with the account provided by your administrator.":
      "Inicia sesión con la cuenta proporcionada por tu administrador.",
    "Email address": "Correo electrónico",
    "Enter your password": "Introduce tu contraseña",
    "Signing in…": "Iniciando sesión…",
    "Sign in to workspace": "Iniciar sesión",
    "Forgot password?": "¿Olvidaste tu contraseña?",
    "Secure access · Accounts are managed by your factory administrator.":
      "Acceso seguro · El administrador de fábrica gestiona las cuentas.",
    "Could not sign in.": "No se pudo iniciar sesión.",
    "ACCOUNT RECOVERY": "RECUPERACIÓN DE CUENTA",
    "Forgot your password?": "¿Olvidaste tu contraseña?",
    "Tell us which account and role need help. An Admin will review your request.":
      "Indica qué cuenta y rol necesitan ayuda. Un administrador revisará tu solicitud.",
    "Request sent to an Admin": "Solicitud enviada al administrador",
    "An Admin will verify your email and role, then provide a temporary password securely outside this app. You’ll be asked to choose a new password when you sign in.":
      "Un administrador verificará tu correo y rol y te proporcionará una contraseña temporal de forma segura fuera de esta aplicación. Al iniciar sesión, se te pedirá que elijas una contraseña nueva.",
    "Back to sign in": "Volver al inicio de sesión",
    "Work email": "Correo de trabajo",
    "Your role": "Tu rol",
    "Select your role": "Selecciona tu rol",
    "Send reset request": "Enviar solicitud de restablecimiento",
    "Reset requests are only visible to your factory Admin.":
      "Solo el administrador de fábrica puede ver las solicitudes de restablecimiento.",
    "Could not submit the request.": "No se pudo enviar la solicitud.",
    "SECURE YOUR ACCOUNT": "PROTEGE TU CUENTA",
    "Choose a new password": "Elige una contraseña nueva",
    "Welcome, {name}. Change your temporary password to continue.":
      "Te damos la bienvenida, {name}. Cambia tu contraseña temporal para continuar.",
    "New password": "Contraseña nueva",
    "Confirm new password": "Confirma la contraseña nueva",
    "Use at least 12 characters. Your temporary password is replaced after saving.":
      "Usa al menos 12 caracteres. La contraseña temporal se reemplazará al guardar.",
    "Saving…": "Guardando…",
    "Set new password": "Establecer contraseña nueva",
    "Your new password is stored securely and is never shown to your Admin.":
      "Tu contraseña nueva se guarda de forma segura y nunca se muestra al administrador.",
    "The passwords do not match.": "Las contraseñas no coinciden.",
    "Could not change your password.": "No se pudo cambiar la contraseña.",
    "WORKSPACE ACCESS": "ACCESO AL ESPACIO DE TRABAJO",
    "User management": "Gestión de usuarios",
    "Create accounts, assign roles, and suspend access.":
      "Crea cuentas, asigna roles y suspende el acceso.",
    "Password reset requests": "Solicitudes de restablecimiento de contraseña",
    "{count} awaiting Admin review":
      "{count} pendientes de revisión del administrador",
    "No pending password reset requests.":
      "No hay solicitudes de restablecimiento pendientes.",
    "Requested account": "Cuenta solicitante",
    "Requested role": "Rol solicitado",
    Received: "Recibida",
    "Temporary password": "Contraseña temporal",
    Action: "Acción",
    "Verify the person’s identity, share the temporary password securely outside this app, then submit it here. They must replace it at their next sign-in.":
      "Verifica la identidad de la persona, comparte la contraseña temporal de forma segura fuera de esta aplicación y envíala aquí. Deberá cambiarla en su próximo inicio de sesión.",
    "Factory accounts": "Cuentas de fábrica",
    "{count} user": "{count} usuario",
    "{count} users": "{count} usuarios",
    User: "Usuario",
    "Assigned roles": "Roles asignados",
    Status: "Estado",
    Manage: "Administrar",
    "No user accounts found.": "No se encontraron cuentas de usuario.",
    "Add user": "Añadir usuario",
    "Share the temporary password directly with the new user.":
      "Comparte la contraseña temporal directamente con el nuevo usuario.",
    "Full name": "Nombre completo",
    "Initial password": "Contraseña inicial",
    "At least 12 characters.": "Al menos 12 caracteres.",
    "Assign roles": "Asignar roles",
    "Select one or more roles for this account.":
      "Selecciona uno o varios roles para esta cuenta.",
    "Create account": "Crear cuenta",
    "User account created.": "Cuenta de usuario creada.",
    "Could not create user.": "No se pudo crear el usuario.",
    "12+ characters": "12+ caracteres",
    "Issue reset": "Restablecer",
    Dismiss: "Descartar",
    "Could not resolve the request.": "No se pudo resolver la solicitud.",
    " (you)": " (tú)",
    Active: "Activa",
    Inactive: "Inactiva",
    Save: "Guardar",
    "Could not update user.": "No se pudo actualizar el usuario.",
    "Updated {name}.": "Se actualizó a {name}.",
    Admin: "Administrador",
    "Production Manager": "Jefe de producción",
    Finance: "Finanzas",
    "Operations Manager": "Jefe de operaciones",
    "Avocado fruit lot": "Lote de aguacate",
    "Inventory lot": "Lote de inventario",
    "Select a batch": "Selecciona un lote",
    "No available batches": "No hay lotes disponibles",
    "Could not register production.": "No se pudo registrar la producción.",
    MANUFACTURING: "FABRICACIÓN",
    "Record avocado processing runs and the batches they produce.":
      "Registra el procesamiento de aguacates y los lotes que produce.",
    "Production register": "Registro de producción",
    "{count} completed runs recorded":
      "{count} producciones completadas registradas",
    Run: "Producción",
    "Avocado input": "Aguacate utilizado",
    "Oil and by-products": "Aceite y subproductos",
    Completed: "Completada",
    "No production runs registered yet.":
      "Aún no hay producciones registradas.",
    "Register production run": "Registrar producción",
    "Consumed fruit is deducted; oil lots are added to inventory.":
      "La fruta consumida se descuenta y los lotes de aceite se añaden al inventario.",
    "Fruit consumed (kg)": "Fruta consumida (kg)",
    "Oil produced (L)": "Aceite producido (L)",
    "Pomace produced (kg)": "Orujo producido (kg)",
    Notes: "Notas",
    "Optional run notes": "Notas opcionales de producción",
    "This register currently supports one fruit lot and records the run as completed when saved.":
      "Este registro admite actualmente un lote de fruta y marca la producción como completada al guardarla.",
    "Save production run": "Guardar producción",
    "Could not save inspection.": "No se pudo guardar la inspección.",
    "QUALITY CONTROL": "CONTROL DE CALIDAD",
    "Record lab checks against avocado and oil inventory batches.":
      "Registra controles de laboratorio para lotes de aguacate y aceite.",
    "Inspection register": "Registro de inspecciones",
    "{count} inspections recorded": "{count} inspecciones registradas",
    Date: "Fecha",
    Batch: "Lote",
    Inspector: "Inspector",
    Result: "Resultado",
    Measurements: "Mediciones",
    "No quality inspections recorded yet.":
      "Aún no hay inspecciones de calidad registradas.",
    "Record inspection": "Registrar inspección",
    "A failed result quarantines its inventory batch.":
      "Un resultado fallido pone el lote de inventario en cuarentena.",
    "Inspector name": "Nombre del inspector",
    Passed: "Aprobada",
    "Failed — quarantine batch": "Fallida — poner lote en cuarentena",
    Pending: "Pendiente",
    "Dry matter (%)": "Materia seca (%)",
    "Acidity / FFA (%)": "Acidez / AGL (%)",
    "Peroxide value": "Índice de peróxidos",
    "Moisture (%)": "Humedad (%)",
    "Optional lab observations": "Observaciones de laboratorio opcionales",
    "Save inspection": "Guardar inspección",
    "Could not register customer.": "No se pudo registrar el cliente.",
    "Could not register order.": "No se pudo registrar el pedido.",
    "CUSTOMER SALES": "VENTAS A CLIENTES",
    "Register customers and the product orders they place with the factory.":
      "Registra clientes y los pedidos de productos que realizan a la fábrica.",
    "Order register": "Registro de pedidos",
    "{count} orders registered": "{count} pedidos registrados",
    Order: "Pedido",
    Customer: "Cliente",
    Product: "Producto",
    Quantity: "Cantidad",
    "Total (RWF)": "Total (RWF)",
    "No customer orders registered yet.":
      "Aún no hay pedidos de clientes registrados.",
    "Register customer": "Registrar cliente",
    "{count} customers on file": "{count} clientes registrados",
    "Customer / business name": "Nombre del cliente / empresa",
    "Customer name": "Nombre del cliente",
    Phone: "Teléfono",
    Email: "Correo electrónico",
    "Add customer": "Añadir cliente",
    "Register customer order": "Registrar pedido del cliente",
    "Creates a draft order record; this does not reserve stock.":
      "Crea un pedido en borrador; no reserva existencias.",
    "Register a customer before adding an order.":
      "Registra un cliente antes de añadir un pedido.",
    "Select customer": "Selecciona un cliente",
    "Product / item": "Producto / artículo",
    "Unit price (RWF)": "Precio unitario (RWF)",
    "Optional order notes": "Notas opcionales del pedido",
    "Save order": "Guardar pedido",
    "Dry matter:": "Materia seca:",
    "Peroxide:": "Peróxidos:",
    "Moisture:": "Humedad:",
    "FACTORY INSIGHTS": "INFORMACIÓN DE FÁBRICA",
    "Review intake, production, quality, and order activity for a selected period.":
      "Consulta la actividad de recepción, producción, calidad y pedidos para un período seleccionado.",
    "Export CSV": "Exportar CSV",
    From: "Desde",
    To: "Hasta",
    "Generate report": "Generar informe",
    "The start date must be on or before the end date.":
      "La fecha de inicio debe ser anterior o igual a la fecha de fin.",
    "Choose a date range of 366 days or less.":
      "Elige un período de 366 días o menos.",
    "Showing {from} – {to} · daily totals include all records for these dates":
      "Período: {from} – {to} · los totales diarios incluyen todos los registros de estas fechas",
    "Your role does not have access to detailed report categories.":
      "Tu rol no tiene acceso a las categorías detalladas del informe.",
    "Daily activity": "Actividad diaria",
    "{count} day": "{count} día",
    "{count} days": "{count} días",
    Deliveries: "Entregas",
    "Accepted (kg)": "Aceptados (kg)",
    "Production runs": "Producciones",
    "Oil (L)": "Aceite (L)",
    Inspections: "Inspecciones",
    Failed: "Fallidas",
    Orders: "Pedidos",
    "Open value (RWF)": "Valor pendiente (RWF)",
    "No activity was recorded for these dates.":
      "No se registró actividad en estas fechas.",
    "Avocado deliveries": "Entregas de aguacate",
    "Completed production runs": "Producciones completadas",
    "{accepted} kg accepted · {rejected} kg rejected":
      "{accepted} kg aceptados · {rejected} kg rechazados",
    "{count} L oil produced": "{count} L de aceite producido",
    "{passed} passed · {failed} failed · {pending} pending":
      "{passed} aprobadas · {failed} fallidas · {pending} pendientes",
    "{count} open · {value} RWF": "{count} abiertos · {value} RWF",
    "Intake deliveries": "Entregas recibidas",
    "Accepted avocado (kg)": "Aguacate aceptado (kg)",
    "Rejected avocado (kg)": "Aguacate rechazado (kg)",
    "Intake value (RWF)": "Valor de recepción (RWF)",
    "Fruit processed (kg)": "Fruta procesada (kg)",
    "Quality inspections": "Inspecciones de calidad",
    "Passed inspections": "Inspecciones aprobadas",
    "Failed inspections": "Inspecciones fallidas",
    "Pending inspections": "Inspecciones pendientes",
    "Open orders": "Pedidos abiertos",
    "Open order value (RWF)": "Valor de pedidos abiertos (RWF)",
    "Reporting period total": "Total del período",
    Overview: "Resumen",
    Farmers: "Productores",
    Reports: "Informes",
    "Farmer payments": "Pagos a productores",
    Accounting: "Contabilidad",
    Soon: "Próximamente",
    "PostgreSQL connected": "PostgreSQL conectado",
    "Database unavailable": "Base de datos no disponible",
    "Live factory database": "Base de datos de fábrica en vivo",
    "Close page menu": "Cerrar menú de páginas",
    "Open page menu": "Abrir menú de páginas",
    "Workspace pages": "Páginas del espacio de trabajo",
    Factory: "Fábrica",
    Commerce: "Comercio",
    Administration: "Administración",
    Workspace: "Espacio de trabajo",
    "Database live": "Base de datos activa",
    "Database offline": "Base de datos desconectada",
    "Sign out": "Cerrar sesión",
    "Collapse sidebar": "Contraer barra lateral",
    "Expand sidebar": "Expandir barra lateral",
    "No farmers yet. Add the first farmer using the form.":
      "Aún no hay productores. Añade el primero mediante el formulario.",
    "SUPPLY CHAIN": "CADENA DE SUMINISTRO",
    "Manage growers and cooperatives supplying the factory.":
      "Gestiona productores y cooperativas que abastecen a la fábrica.",
    "Farmer directory": "Directorio de productores",
    "{count} registered": "{count} registrados",
    Farmer: "Productor",
    Code: "Código",
    Village: "Pueblo",
    "Add farmer": "Añadir productor",
    "Enter the grower’s contact details":
      "Introduce los datos de contacto del productor",
    "Phone number": "Número de teléfono",
    "Village / cooperative": "Pueblo / cooperativa",
    "Where they supply from": "Lugar de procedencia",
    "Save farmer": "Guardar productor",
    "Could not save farmer.": "No se pudo guardar el productor.",
    "RAW MATERIALS": "MATERIAS PRIMAS",
    "Record avocado deliveries, quality measurements, and accepted stock.":
      "Registra entregas de aguacate, mediciones de calidad y existencias aceptadas.",
    "Recent avocado deliveries": "Entregas recientes de aguacate",
    "Each accepted intake creates a traceable inventory batch.":
      "Cada recepción aceptada crea un lote de inventario trazable.",
    "Record avocado intake": "Registrar recepción de aguacate",
    "Net and accepted weights are calculated automatically.":
      "Los pesos neto y aceptado se calculan automáticamente.",
    "Register a farmer before recording an intake.":
      "Registra un productor antes de registrar una recepción.",
    "Select farmer": "Selecciona un productor",
    "Avocado variety": "Variedad de aguacate",
    "Gross weight (kg)": "Peso bruto (kg)",
    "Tare weight (kg)": "Peso de tara (kg)",
    "Rejected (kg)": "Rechazado (kg)",
    "Price per accepted kg (RWF)": "Precio por kg aceptado (RWF)",
    "Pricing is entered manually for now. Dry-matter-based pricing rules can be added after the factory’s formula is confirmed.":
      "Por ahora, los precios se introducen manualmente. Se podrán añadir reglas basadas en materia seca cuando se confirme la fórmula de la fábrica.",
    "Save avocado intake & create batch": "Guardar recepción y crear lote",
    "No intake records yet.": "Aún no hay registros de recepción.",
    Delivery: "Entrega",
    Variety: "Variedad",
    Accepted: "Aceptado",
    "Could not save intake.": "No se pudo guardar la recepción.",
    Retry: "Reintentar",
    "Loading factory data…": "Cargando datos de fábrica…",
    "Checking your session…": "Verificando tu sesión…",
    "Could not verify the current session.":
      "No se pudo verificar la sesión actual.",
    "Could not load factory data.":
      "No se pudieron cargar los datos de fábrica.",
    "Could not sign out.": "No se pudo cerrar la sesión.",
    Password: "Contraseña",
    "coming soon": "próximamente",
    "Account menu for {name}": "Menú de cuenta de {name}",
    "in this reporting period": "en este período del informe",
    draft: "borrador",
    confirmed: "confirmado",
    completed: "completada",
    cancelled: "cancelado",
  },
  fr: {
    Language: "Langue",
    "Afrizola Workspace Management": "Gestion de l’espace de travail Afrizola",
    "Afrizola avocado logo": "Logo avocat Afrizola",
    "Workspace Management": "Gestion de l’espace de travail",
    "FACTORY OPERATIONS": "OPÉRATIONS DE L’USINE",
    "From harvest to ": "De la récolte à une ",
    "high-quality oil.": "huile de haute qualité.",
    "One workspace to keep every delivery, production run, and quality check connected.":
      "Un espace de travail pour relier chaque livraison, production et contrôle qualité.",
    "Avocado intake": "Réception d’avocats",
    "Trace every delivery": "Suivre chaque livraison",
    Production: "Production",
    "Follow each batch": "Suivre chaque lot",
    "Quality control": "Contrôle qualité",
    "Keep standards visible": "Garder les normes visibles",
    "Customer orders": "Commandes clients",
    "Stay on top of demand": "Suivre la demande",
    "Connected factory workspace": "Espace de travail connecté à l’usine",
    "YOUR FACTORY WORKSPACE": "VOTRE ESPACE DE TRAVAIL D’USINE",
    "Welcome back": "Ravi de vous revoir",
    "Sign in with the account provided by your administrator.":
      "Connectez-vous avec le compte fourni par votre administrateur.",
    "Email address": "Adresse e-mail",
    "Enter your password": "Saisissez votre mot de passe",
    "Signing in…": "Connexion…",
    "Sign in to workspace": "Se connecter",
    "Forgot password?": "Mot de passe oublié ?",
    "Secure access · Accounts are managed by your factory administrator.":
      "Accès sécurisé · Les comptes sont gérés par l’administrateur de l’usine.",
    "Could not sign in.": "Connexion impossible.",
    "ACCOUNT RECOVERY": "RÉCUPÉRATION DU COMPTE",
    "Forgot your password?": "Mot de passe oublié ?",
    "Tell us which account and role need help. An Admin will review your request.":
      "Indiquez le compte et le rôle concernés. Un administrateur examinera votre demande.",
    "Request sent to an Admin": "Demande envoyée à un administrateur",
    "An Admin will verify your email and role, then provide a temporary password securely outside this app. You’ll be asked to choose a new password when you sign in.":
      "Un administrateur vérifiera votre e-mail et votre rôle, puis vous transmettra un mot de passe temporaire de manière sécurisée en dehors de cette application. Vous devrez choisir un nouveau mot de passe lors de votre connexion.",
    "Back to sign in": "Retour à la connexion",
    "Work email": "E-mail professionnel",
    "Your role": "Votre rôle",
    "Select your role": "Sélectionnez votre rôle",
    "Send reset request": "Envoyer la demande de réinitialisation",
    "Reset requests are only visible to your factory Admin.":
      "Seul l’administrateur de l’usine peut consulter les demandes de réinitialisation.",
    "Could not submit the request.": "Impossible d’envoyer la demande.",
    "SECURE YOUR ACCOUNT": "SÉCURISEZ VOTRE COMPTE",
    "Choose a new password": "Choisissez un nouveau mot de passe",
    "Welcome, {name}. Change your temporary password to continue.":
      "Bienvenue, {name}. Modifiez votre mot de passe temporaire pour continuer.",
    "New password": "Nouveau mot de passe",
    "Confirm new password": "Confirmez le nouveau mot de passe",
    "Use at least 12 characters. Your temporary password is replaced after saving.":
      "Utilisez au moins 12 caractères. Votre mot de passe temporaire sera remplacé après l’enregistrement.",
    "Saving…": "Enregistrement…",
    "Set new password": "Définir un nouveau mot de passe",
    "Your new password is stored securely and is never shown to your Admin.":
      "Votre nouveau mot de passe est stocké de manière sécurisée et n’est jamais visible par l’administrateur.",
    "The passwords do not match.": "Les mots de passe ne correspondent pas.",
    "Could not change your password.":
      "Impossible de modifier votre mot de passe.",
    "WORKSPACE ACCESS": "ACCÈS À L’ESPACE DE TRAVAIL",
    "User management": "Gestion des utilisateurs",
    "Create accounts, assign roles, and suspend access.":
      "Créez des comptes, attribuez des rôles et suspendez l’accès.",
    "Password reset requests": "Demandes de réinitialisation du mot de passe",
    "{count} awaiting Admin review":
      "{count} en attente de validation par l’administrateur",
    "No pending password reset requests.":
      "Aucune demande de réinitialisation en attente.",
    "Requested account": "Compte demandeur",
    "Requested role": "Rôle demandé",
    Received: "Reçue",
    "Temporary password": "Mot de passe temporaire",
    Action: "Action",
    "Verify the person’s identity, share the temporary password securely outside this app, then submit it here. They must replace it at their next sign-in.":
      "Vérifiez l’identité de la personne, transmettez-lui le mot de passe temporaire de manière sécurisée en dehors de cette application, puis saisissez-le ici. Elle devra le remplacer lors de sa prochaine connexion.",
    "Factory accounts": "Comptes de l’usine",
    "{count} user": "{count} utilisateur",
    "{count} users": "{count} utilisateurs",
    User: "Utilisateur",
    "Assigned roles": "Rôles attribués",
    Status: "Statut",
    Manage: "Gérer",
    "No user accounts found.": "Aucun compte utilisateur trouvé.",
    "Add user": "Ajouter un utilisateur",
    "Share the temporary password directly with the new user.":
      "Communiquez directement le mot de passe temporaire au nouvel utilisateur.",
    "Full name": "Nom complet",
    "Initial password": "Mot de passe initial",
    "At least 12 characters.": "12 caractères minimum.",
    "Assign roles": "Attribuer des rôles",
    "Select one or more roles for this account.":
      "Sélectionnez un ou plusieurs rôles pour ce compte.",
    "Create account": "Créer le compte",
    "User account created.": "Compte utilisateur créé.",
    "Could not create user.": "Impossible de créer l’utilisateur.",
    "12+ characters": "12 caractères ou plus",
    "Issue reset": "Réinitialiser",
    Dismiss: "Ignorer",
    "Could not resolve the request.": "Impossible de traiter la demande.",
    " (you)": " (vous)",
    Active: "Actif",
    Inactive: "Inactif",
    Save: "Enregistrer",
    "Could not update user.": "Impossible de mettre à jour l’utilisateur.",
    "Updated {name}.": "{name} a été mis à jour.",
    Admin: "Administrateur",
    "Production Manager": "Responsable de production",
    Finance: "Finance",
    "Operations Manager": "Responsable des opérations",
    "Avocado fruit lot": "Lot de chair d’avocat",
    "Inventory lot": "Lot de stock",
    "Select a batch": "Sélectionnez un lot",
    "No available batches": "Aucun lot disponible",
    "Could not register production.": "Impossible d’enregistrer la production.",
    MANUFACTURING: "FABRICATION",
    "Record avocado processing runs and the batches they produce.":
      "Enregistrez la transformation des avocats et les lots produits.",
    "Production register": "Registre de production",
    "{count} completed runs recorded":
      "{count} productions terminées enregistrées",
    Run: "Production",
    "Avocado input": "Avocats utilisés",
    "Oil and by-products": "Huile et sous-produits",
    Completed: "Terminée",
    "No production runs registered yet.":
      "Aucune production enregistrée pour le moment.",
    "Register production run": "Enregistrer une production",
    "Consumed fruit is deducted; oil lots are added to inventory.":
      "Les fruits utilisés sont déduits et les lots d’huile sont ajoutés au stock.",
    "Fruit consumed (kg)": "Fruits utilisés (kg)",
    "Oil produced (L)": "Huile produite (L)",
    "Pomace produced (kg)": "Tourteau produit (kg)",
    Notes: "Notes",
    "Optional run notes": "Notes facultatives sur la production",
    "This register currently supports one fruit lot and records the run as completed when saved.":
      "Ce registre prend actuellement en charge un seul lot de fruits et marque la production comme terminée lors de l’enregistrement.",
    "Save production run": "Enregistrer la production",
    "Could not save inspection.": "Impossible d’enregistrer l’inspection.",
    "QUALITY CONTROL": "CONTRÔLE QUALITÉ",
    "Record lab checks against avocado and oil inventory batches.":
      "Enregistrez les contrôles de laboratoire des lots d’avocats et d’huile.",
    "Inspection register": "Registre des inspections",
    "{count} inspections recorded": "{count} inspections enregistrées",
    Date: "Date",
    Batch: "Lot",
    Inspector: "Inspecteur",
    Result: "Résultat",
    Measurements: "Mesures",
    "No quality inspections recorded yet.":
      "Aucune inspection qualité enregistrée pour le moment.",
    "Record inspection": "Enregistrer une inspection",
    "A failed result quarantines its inventory batch.":
      "Un résultat négatif place le lot en quarantaine.",
    "Inspector name": "Nom de l’inspecteur",
    Passed: "Conforme",
    "Failed — quarantine batch": "Non conforme — mettre le lot en quarantaine",
    Pending: "En attente",
    "Dry matter (%)": "Matière sèche (%)",
    "Acidity / FFA (%)": "Acidité / acides gras libres (%)",
    "Peroxide value": "Indice de peroxyde",
    "Moisture (%)": "Humidité (%)",
    "Optional lab observations": "Observations de laboratoire facultatives",
    "Save inspection": "Enregistrer l’inspection",
    "Could not register customer.": "Impossible d’enregistrer le client.",
    "Could not register order.": "Impossible d’enregistrer la commande.",
    "CUSTOMER SALES": "VENTES CLIENTS",
    "Register customers and the product orders they place with the factory.":
      "Enregistrez les clients et les commandes de produits passées auprès de l’usine.",
    "Order register": "Registre des commandes",
    "{count} orders registered": "{count} commandes enregistrées",
    Order: "Commande",
    Customer: "Client",
    Product: "Produit",
    Quantity: "Quantité",
    "Total (RWF)": "Total (RWF)",
    "No customer orders registered yet.":
      "Aucune commande client enregistrée pour le moment.",
    "Register customer": "Enregistrer un client",
    "{count} customers on file": "{count} clients enregistrés",
    "Customer / business name": "Nom du client / de l’entreprise",
    "Customer name": "Nom du client",
    Phone: "Téléphone",
    Email: "E-mail",
    "Add customer": "Ajouter un client",
    "Register customer order": "Enregistrer une commande client",
    "Creates a draft order record; this does not reserve stock.":
      "Crée une commande provisoire sans réserver de stock.",
    "Register a customer before adding an order.":
      "Enregistrez un client avant d’ajouter une commande.",
    "Select customer": "Sélectionnez un client",
    "Product / item": "Produit / article",
    "Unit price (RWF)": "Prix unitaire (RWF)",
    "Optional order notes": "Notes facultatives sur la commande",
    "Save order": "Enregistrer la commande",
    "Dry matter:": "Matière sèche :",
    "Peroxide:": "Peroxyde :",
    "Moisture:": "Humidité :",
    "FACTORY INSIGHTS": "APERÇU DE L’USINE",
    "Review intake, production, quality, and order activity for a selected period.":
      "Consultez les réceptions, la production, la qualité et les commandes sur une période donnée.",
    "Export CSV": "Exporter en CSV",
    From: "Du",
    To: "Au",
    "Generate report": "Générer le rapport",
    "The start date must be on or before the end date.":
      "La date de début doit être antérieure ou égale à la date de fin.",
    "Choose a date range of 366 days or less.":
      "Choisissez une période de 366 jours maximum.",
    "Showing {from} – {to} · daily totals include all records for these dates":
      "Période : {from} – {to} · les totaux quotidiens incluent tous les enregistrements de ces dates",
    "Your role does not have access to detailed report categories.":
      "Votre rôle ne permet pas d’accéder aux catégories détaillées du rapport.",
    "Daily activity": "Activité quotidienne",
    "{count} day": "{count} jour",
    "{count} days": "{count} jours",
    Deliveries: "Livraisons",
    "Accepted (kg)": "Acceptés (kg)",
    "Production runs": "Productions",
    "Oil (L)": "Huile (L)",
    Inspections: "Inspections",
    Failed: "Non conformes",
    Orders: "Commandes",
    "Open value (RWF)": "Montant en cours (RWF)",
    "No activity was recorded for these dates.":
      "Aucune activité n’a été enregistrée à ces dates.",
    "Avocado deliveries": "Livraisons d’avocats",
    "Completed production runs": "Productions terminées",
    "{accepted} kg accepted · {rejected} kg rejected":
      "{accepted} kg acceptés · {rejected} kg rejetés",
    "{count} L oil produced": "{count} L d’huile produite",
    "{passed} passed · {failed} failed · {pending} pending":
      "{passed} conformes · {failed} non conformes · {pending} en attente",
    "{count} open · {value} RWF": "{count} en cours · {value} RWF",
    "Intake deliveries": "Livraisons reçues",
    "Accepted avocado (kg)": "Avocats acceptés (kg)",
    "Rejected avocado (kg)": "Avocats rejetés (kg)",
    "Intake value (RWF)": "Valeur des réceptions (RWF)",
    "Fruit processed (kg)": "Fruits transformés (kg)",
    "Quality inspections": "Inspections qualité",
    "Passed inspections": "Inspections conformes",
    "Failed inspections": "Inspections non conformes",
    "Pending inspections": "Inspections en attente",
    "Open orders": "Commandes en cours",
    "Open order value (RWF)": "Montant des commandes en cours (RWF)",
    "Reporting period total": "Total de la période",
    Overview: "Vue d’ensemble",
    Farmers: "Producteurs",
    Reports: "Rapports",
    "Farmer payments": "Paiements des producteurs",
    Accounting: "Comptabilité",
    Soon: "Bientôt",
    "PostgreSQL connected": "PostgreSQL connecté",
    "Database unavailable": "Base de données indisponible",
    "Live factory database": "Base de données de l’usine en direct",
    "Close page menu": "Fermer le menu des pages",
    "Open page menu": "Ouvrir le menu des pages",
    "Workspace pages": "Pages de l’espace de travail",
    Factory: "Usine",
    Commerce: "Commerce",
    Administration: "Administration",
    Workspace: "Espace de travail",
    "Database live": "Base de données active",
    "Database offline": "Base de données hors ligne",
    "Sign out": "Se déconnecter",
    "Collapse sidebar": "Réduire la barre latérale",
    "Expand sidebar": "Développer la barre latérale",
    "No farmers yet. Add the first farmer using the form.":
      "Aucun producteur pour le moment. Ajoutez le premier à l’aide du formulaire.",
    "SUPPLY CHAIN": "CHAÎNE D’APPROVISIONNEMENT",
    "Manage growers and cooperatives supplying the factory.":
      "Gérez les producteurs et coopératives qui approvisionnent l’usine.",
    "Farmer directory": "Répertoire des producteurs",
    "{count} registered": "{count} enregistrés",
    Farmer: "Producteur",
    Code: "Code",
    Village: "Village",
    "Add farmer": "Ajouter un producteur",
    "Enter the grower’s contact details":
      "Saisissez les coordonnées du producteur",
    "Phone number": "Numéro de téléphone",
    "Village / cooperative": "Village / coopérative",
    "Where they supply from": "Lieu d’approvisionnement",
    "Save farmer": "Enregistrer le producteur",
    "Could not save farmer.": "Impossible d’enregistrer le producteur.",
    "RAW MATERIALS": "MATIÈRES PREMIÈRES",
    "Record avocado deliveries, quality measurements, and accepted stock.":
      "Enregistrez les livraisons d’avocats, les mesures de qualité et les stocks acceptés.",
    "Recent avocado deliveries": "Livraisons récentes d’avocats",
    "Each accepted intake creates a traceable inventory batch.":
      "Chaque réception acceptée crée un lot de stock traçable.",
    "Record avocado intake": "Enregistrer une réception d’avocats",
    "Net and accepted weights are calculated automatically.":
      "Les poids net et accepté sont calculés automatiquement.",
    "Register a farmer before recording an intake.":
      "Enregistrez un producteur avant une réception.",
    "Select farmer": "Sélectionnez un producteur",
    "Avocado variety": "Variété d’avocat",
    "Gross weight (kg)": "Poids brut (kg)",
    "Tare weight (kg)": "Poids de tare (kg)",
    "Rejected (kg)": "Rejetés (kg)",
    "Price per accepted kg (RWF)": "Prix au kg accepté (RWF)",
    "Pricing is entered manually for now. Dry-matter-based pricing rules can be added after the factory’s formula is confirmed.":
      "Les prix sont saisis manuellement pour le moment. Des règles basées sur la matière sèche pourront être ajoutées après validation de la formule de l’usine.",
    "Save avocado intake & create batch":
      "Enregistrer la réception et créer un lot",
    "No intake records yet.": "Aucune réception enregistrée pour le moment.",
    Delivery: "Livraison",
    Variety: "Variété",
    Accepted: "Acceptés",
    "Could not save intake.": "Impossible d’enregistrer la réception.",
    Retry: "Réessayer",
    "Loading factory data…": "Chargement des données de l’usine…",
    "Checking your session…": "Vérification de votre session…",
    "Could not verify the current session.":
      "Impossible de vérifier la session actuelle.",
    "Could not load factory data.":
      "Impossible de charger les données de l’usine.",
    "Could not sign out.": "Impossible de se déconnecter.",
    Password: "Mot de passe",
    "coming soon": "bientôt",
    "Account menu for {name}": "Menu du compte de {name}",
    "in this reporting period": "sur cette période",
    draft: "brouillon",
    confirmed: "confirmée",
    completed: "terminée",
    cancelled: "annulée",
  },
};

type LanguageContextValue = {
  language: Language;
  locale: string;
  setLanguage: (language: Language) => void;
  t: (key: string, values?: Record<string, string | number>) => string;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);
const languageStorageKey = "avocado-dashboard-language";
const locales: Record<Language, string> = { en: "en", es: "es", fr: "fr" };

function initialLanguage(): Language {
  const saved = window.localStorage.getItem(languageStorageKey);
  return saved === "es" || saved === "fr" ? saved : "en";
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(initialLanguage);

  const setLanguage = useCallback((nextLanguage: Language) => {
    setLanguageState(nextLanguage);
    window.localStorage.setItem(languageStorageKey, nextLanguage);
  }, []);

  const t = useCallback(
    (key: string, values?: Record<string, string | number>) => {
      const message =
        language === "en" ? key : (translations[language][key] ?? key);
      if (!values) return message;
      return message.replace(/\{(\w+)\}/g, (_, name: string) =>
        String(values[name] ?? `{${name}}`),
      );
    },
    [language],
  );

  useEffect(() => {
    document.documentElement.lang = locales[language];
    document.title = t("Afrizola Workspace Management");
  }, [language, t]);

  return (
    <LanguageContext.Provider
      value={{ language, locale: locales[language], setLanguage, t }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useI18n() {
  const context = useContext(LanguageContext);
  if (!context)
    throw new Error("useI18n must be used within a LanguageProvider.");
  return context;
}

export function LanguageMenu({ className = "" }: { className?: string }) {
  const { language, setLanguage, t } = useI18n();

  return (
    <label className={`language-menu ${className}`}>
      <span className="sr-only">{t("Language")}</span>
      <select
        className="language-select"
        aria-label={t("Language")}
        value={language}
        onChange={(event) => {
          const value = event.currentTarget.value;
          if (value === "en" || value === "es" || value === "fr")
            setLanguage(value);
        }}
      >
        <option value="en">English</option>
        <option value="es">Español</option>
        <option value="fr">Français</option>
      </select>
    </label>
  );
}
