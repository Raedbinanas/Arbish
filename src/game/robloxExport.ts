export const ROBLOX_MENU_MODULE_LUA = `--[[
  ArbishMenu (ReplicatedStorage -> ModuleScript: "ArbishMenu")
  My Shift at Arbish Bites — Full Makkah Menu, Combo Recipes & Staff Catalog
]]

local ArbishMenu = {}

ArbishMenu.Items = {
	{
		Id = "classic-burger",
		Name = "Arbish Classic Burger",
		PriceSAR = 24,
		RequiresGrill = true,
		RequiresFryer = false,
		RequiresDrink = false,
		Color = Color3.fromRGB(220, 38, 38),
	},
	{
		Id = "double-smash",
		Name = "Double Smash Burger",
		PriceSAR = 34,
		RequiresGrill = true,
		RequiresFryer = false,
		RequiresDrink = false,
		Color = Color3.fromRGB(245, 158, 11),
	},
	{
		Id = "crispy-chicken",
		Name = "Crispy Chicken Burger",
		PriceSAR = 28,
		RequiresGrill = false,
		RequiresFryer = true,
		RequiresDrink = false,
		Color = Color3.fromRGB(249, 115, 22),
	},
	{
		Id = "loaded-fries",
		Name = "Golden Loaded Fries",
		PriceSAR = 16,
		RequiresGrill = false,
		RequiresFryer = true,
		RequiresDrink = false,
		Color = Color3.fromRGB(250, 204, 21),
	},
	{
		Id = "chicken-bites",
		Name = "Arbish Chicken Bites",
		PriceSAR = 22,
		RequiresGrill = false,
		RequiresFryer = true,
		RequiresDrink = false,
		Color = Color3.fromRGB(234, 88, 12),
	},
	{
		Id = "onion-rings",
		Name = "Crispy Onion Rings",
		PriceSAR = 14,
		RequiresGrill = false,
		RequiresFryer = true,
		RequiresDrink = false,
		Color = Color3.fromRGB(234, 179, 8),
	},
	{
		Id = "soft-drink",
		Name = "Arbish Chilled Cola",
		PriceSAR = 9,
		RequiresGrill = false,
		RequiresFryer = false,
		RequiresDrink = true,
		Color = Color3.fromRGB(37, 99, 235),
	},
	{
		Id = "diet-soda",
		Name = "Diet Cola Zero",
		PriceSAR = 9,
		RequiresGrill = false,
		RequiresFryer = false,
		RequiresDrink = true,
		Color = Color3.fromRGB(148, 163, 184),
	},
	{
		Id = "water-bottle",
		Name = "Makkah Spring Water",
		PriceSAR = 5,
		RequiresGrill = false,
		RequiresFryer = false,
		RequiresDrink = true,
		Color = Color3.fromRGB(56, 189, 248),
	},
	{
		Id = "sun-top",
		Name = "Sun Top Mango Juice",
		PriceSAR = 7,
		RequiresGrill = false,
		RequiresFryer = false,
		RequiresDrink = true,
		Color = Color3.fromRGB(251, 146, 60),
	},
	{
		Id = "kids-meal",
		Name = "Arbish Kids Meal Box",
		PriceSAR = 29,
		RequiresGrill = true,
		RequiresFryer = true,
		RequiresDrink = true,
		Color = Color3.fromRGB(16, 185, 129),
	},
	{
		Id = "feast-combo",
		Name = "Arbish Makkah Feast Combo",
		PriceSAR = 48,
		RequiresGrill = true,
		RequiresFryer = true,
		RequiresDrink = true,
		Color = Color3.fromRGB(168, 85, 247),
	},
}

ArbishMenu.Workers = {
	{ Role = "grill", Name = "Chef Tariq", Cost = 120, Color = Color3.fromRGB(220, 38, 38) },
	{ Role = "fryer", Name = "Chef Omar", Cost = 140, Color = Color3.fromRGB(234, 88, 12) },
	{ Role = "runner", Name = "Runner Zaid", Cost = 180, Color = Color3.fromRGB(16, 185, 129) },
}

function ArbishMenu.PickRandomOrder()
	local idx = math.random(1, #ArbishMenu.Items)
	return ArbishMenu.Items[idx]
end

return ArbishMenu
`;

export const ROBLOX_SERVER_SCRIPT_LUA = `--[[
  ArbishGameServer (ServerScriptService -> Script: "ArbishGameServer")
  Full My Shift at Arbish Bites Makkah Gameplay Loop + Future Lighting Ultra Shaders!
]]

local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Lighting = game:GetService("Lighting")

local ArbishMenu = require(ReplicatedStorage:WaitForChild("ArbishMenu"))
local StatusEvent = ReplicatedStorage:WaitForChild("ArbishStatusEvent")
local JumpEvent = ReplicatedStorage:WaitForChild("ArbishJumpStationEvent")

local Restaurant = workspace:WaitForChild("ArbishRestaurant")
local GrillPart = Restaurant:WaitForChild("GrillStation")
local FryerPart = Restaurant:WaitForChild("FryerStation")
local DrinkPart = Restaurant:WaitForChild("DrinkStation")
local PrepPart = Restaurant:WaitForChild("PrepCounter")
local CounterPart = Restaurant:WaitForChild("OrderCounter")
local DriveThruPart = Restaurant:WaitForChild("DriveThruWindow")
local StaffPart = Restaurant:WaitForChild("StaffKiosk")

local StationLocations = {
	grill = GrillPart.Position + Vector3.new(0, 3.5, 4.5),
	fryer = FryerPart.Position + Vector3.new(0, 3.5, 4.5),
	drinks = DrinkPart.Position + Vector3.new(0, 3.5, 4.5),
	prep = PrepPart.Position + Vector3.new(0, 3.5, 4.5),
	counter = CounterPart.Position + Vector3.new(0, 3.5, 5),
	drivethru = DriveThruPart.Position + Vector3.new(5, 3.5, 0),
	loft = Vector3.new(-6, 17.5, 2),
	outside = Vector3.new(0, 3.5, 24),
}

local playerTools = {} -- [Player] = { itemId = string, label = string, cooked = boolean, color = Color3 }
local activeWalkIn = nil -- { model = Model, order = table }
local activeDriveThru = nil -- { model = Model, order = table }
local hiredCount = 0

local function clearPlayerHeldProp(player)
	local char = player.Character
	if not char then return end
	local oldProp = char:FindFirstChild("ArbishHeldItem")
	if oldProp then oldProp:Destroy() end
end

local function attachHeldProp(player, label, color)
	clearPlayerHeldProp(player)
	local char = player.Character
	if not char then return end
	local hand = char:FindFirstChild("RightHand") or char:FindFirstChild("Right Arm") or char:FindFirstChild("HumanoidRootPart")
	if not hand then return end

	local box = Instance.new("Part")
	box.Name = "ArbishHeldItem"
	box.Size = Vector3.new(1.3, 0.55, 1.3)
	box.Color = color
	box.Material = Enum.Material.SmoothPlastic
	box.Reflectance = 0.08
	box.CanCollide = false
	box.Massless = true
	box.CFrame = hand.CFrame * CFrame.new(0, -0.7, -0.65)
	box.Parent = char

	local weld = Instance.new("WeldConstraint")
	weld.Part0 = hand
	weld.Part1 = box
	weld.Parent = box

	local gui = Instance.new("BillboardGui")
	gui.Size = UDim2.fromOffset(170, 34)
	gui.StudsOffset = Vector3.new(0, 1.3, 0)
	gui.AlwaysOnTop = true
	local txt = Instance.new("TextLabel")
	txt.Size = UDim2.fromScale(1, 1)
	txt.BackgroundColor3 = Color3.fromRGB(9, 13, 24)
	txt.BackgroundTransparency = 0.15
	txt.TextColor3 = Color3.fromRGB(255, 255, 255)
	txt.Font = Enum.Font.GothamBold
	txt.TextScaled = true
	txt.Text = label
	txt.Parent = gui
	gui.Parent = box
end

local function giveTool(player, itemId, label, cooked, color)
	playerTools[player] = { itemId = itemId, label = label, cooked = cooked, color = color }
	attachHeldProp(player, label, color)
	StatusEvent:FireClient(player, "HELD", label)
end

local function clearTool(player)
	playerTools[player] = nil
	clearPlayerHeldProp(player)
	StatusEvent:FireClient(player, "HELD", "Hands Empty")
end

local function broadcastCurrentOrders(targetPlayer)
	local walkText = activeWalkIn and (activeWalkIn.order.Name .. " (" .. activeWalkIn.order.PriceSAR .. " SAR)") or "Waiting..."
	local dtText = activeDriveThru and (activeDriveThru.order.Name .. " (+" .. (activeDriveThru.order.PriceSAR + 6) .. " SAR)") or "Clear"
	if targetPlayer then
		StatusEvent:FireClient(targetPlayer, "ORDERS", { walkIn = walkText, driveThru = dtText })
	else
		StatusEvent:FireAllClients("ORDERS", { walkIn = walkText, driveThru = dtText })
	end
end

local function bindPrompt(part, actionText, objectText, onTrigger)
	local prompt = part:FindFirstChildOfClass("ProximityPrompt") or Instance.new("ProximityPrompt")
	prompt.ActionText = actionText
	prompt.ObjectText = objectText
	prompt.HoldDuration = 0.2
	prompt.MaxActivationDistance = 12
	prompt.Parent = part
	prompt.Triggered:Connect(onTrigger)
end

bindPrompt(GrillPart, "Grill Fresh Patty", "Arbish Flat-Top Grill", function(player)
	giveTool(player, "grilled-patty", "Sizzling Arbish Burger", true, Color3.fromRGB(220, 38, 38))
	StatusEvent:FireClient(player, "TOAST", "Grilled fresh Halal patty on the flat-top!")
end)

bindPrompt(FryerPart, "Fry Crispy Chicken & Fries", "Golden Twin Deep Fryer", function(player)
	giveTool(player, "fried-batch", "Golden Fryer Basket", true, Color3.fromRGB(249, 115, 22))
	StatusEvent:FireClient(player, "TOAST", "Crisped Loaded Fries & Chicken Bites!")
end)

bindPrompt(DrinkPart, "Pour Chilled Beverage", "Arbish Soda Fountain", function(player)
	giveTool(player, "chilled-drink", "Chilled Drink & Sun Top", true, Color3.fromRGB(59, 130, 246))
	StatusEvent:FireClient(player, "TOAST", "Poured ice-cold beverage!")
end)

bindPrompt(PrepPart, "Plate Complete Tray", "Arbish Prep & Assembly", function(player)
	local held = playerTools[player]
	if not held then
		StatusEvent:FireClient(player, "TOAST", "Cook at Grill, Fryer, or Drinks first!")
		return
	end
	local order = (activeWalkIn and activeWalkIn.order) or (activeDriveThru and activeDriveThru.order) or ArbishMenu.PickRandomOrder()
	giveTool(player, order.Id, order.Name .. " Tray", true, order.Color)
	StatusEvent:FireClient(player, "TOAST", "Plated " .. order.Name .. " — deliver to Counter or Drive-Thru!")
end)

local function rewardServe(player, earned, isDriveThru)
	local stats = player:FindFirstChild("leaderstats")
	if stats then
		stats.SAR.Value += earned
		stats.Orders.Value += 1
		stats.Streak.Value += 1
	end
	clearTool(player)
	local tag = isDriveThru and "Drive-Thru" or "Walk-In"
	StatusEvent:FireAllClients("TOAST", ("%s served %s (+%d SAR)!"):format(player.Name, tag, earned))
end

bindPrompt(CounterPart, "Serve Walk-In Guest", "Front Register Counter", function(player)
	if not activeWalkIn then
		StatusEvent:FireClient(player, "TOAST", "Next Makkah walk-in arriving soon...")
		return
	end
	if not playerTools[player] then
		StatusEvent:FireClient(player, "TOAST", "Plate a meal tray at the Prep Counter first!")
		return
	end
	local earned = activeWalkIn.order.PriceSAR
	local customerModel = activeWalkIn.model
	activeWalkIn = nil
	rewardServe(player, earned, false)
	broadcastCurrentOrders()
	if customerModel then
		task.delay(0.35, function()
			if customerModel.Parent then customerModel:Destroy() end
		end)
	end
end)

bindPrompt(DriveThruPart, "Hand Bag to Drive-Thru Car", "Al-Naseem Drive-Thru Window", function(player)
	if not activeDriveThru then
		StatusEvent:FireClient(player, "TOAST", "No car at Drive-Thru window right now.")
		return
	end
	if not playerTools[player] then
		StatusEvent:FireClient(player, "TOAST", "Plate a meal tray at the Prep Counter first!")
		return
	end
	local earned = activeDriveThru.order.PriceSAR + 6
	local carModel = activeDriveThru.model
	activeDriveThru = nil
	rewardServe(player, earned, true)
	broadcastCurrentOrders()
	if carModel then
		task.delay(0.4, function()
			if carModel.Parent then carModel:Destroy() end
		end)
	end
end)

local function spawnR6CharacterVisual(name, pos, shirtColor, pantsColor, badgeText)
	local model = Instance.new("Model")
	model.Name = name

	local skinColor = Color3.fromRGB(224, 172, 136)
	local torso = Instance.new("Part")
	torso.Name = "HumanoidRootPart"
	torso.Size = Vector3.new(2.0, 2.2, 1.1)
	torso.Anchored = true
	torso.Material = Enum.Material.SmoothPlastic
	torso.Color = shirtColor
	torso.Position = pos
	torso.Parent = model

	local head = Instance.new("Part")
	head.Name = "Head"
	head.Size = Vector3.new(1.3, 1.3, 1.3)
	head.Anchored = true
	head.Material = Enum.Material.SmoothPlastic
	head.Color = skinColor
	head.Position = pos + Vector3.new(0, 1.85, 0)
	head.Parent = model

	local leftArm = Instance.new("Part")
	leftArm.Size = Vector3.new(0.85, 2.0, 0.9)
	leftArm.Anchored = true
	leftArm.Material = Enum.Material.SmoothPlastic
	leftArm.Color = skinColor
	leftArm.Position = pos + Vector3.new(-1.5, -0.05, 0)
	leftArm.Parent = model

	local rightArm = Instance.new("Part")
	rightArm.Size = Vector3.new(0.85, 2.0, 0.9)
	rightArm.Anchored = true
	rightArm.Material = Enum.Material.SmoothPlastic
	rightArm.Color = skinColor
	rightArm.Position = pos + Vector3.new(1.5, -0.05, 0)
	rightArm.Parent = model

	local leftLeg = Instance.new("Part")
	leftLeg.Size = Vector3.new(0.9, 2.0, 1.0)
	leftLeg.Anchored = true
	leftLeg.Material = Enum.Material.SmoothPlastic
	leftLeg.Color = pantsColor
	leftLeg.Position = pos + Vector3.new(-0.52, -2.1, 0)
	leftLeg.Parent = model

	local rightLeg = Instance.new("Part")
	rightLeg.Size = Vector3.new(0.9, 2.0, 1.0)
	rightLeg.Anchored = true
	rightLeg.Material = Enum.Material.SmoothPlastic
	rightLeg.Color = pantsColor
	rightLeg.Position = pos + Vector3.new(0.52, -2.1, 0)
	rightLeg.Parent = model

	if badgeText then
		local gui = Instance.new("BillboardGui")
		gui.Size = UDim2.fromOffset(250, 56)
		gui.StudsOffset = Vector3.new(0, 2.1, 0)
		gui.AlwaysOnTop = true
		local lbl = Instance.new("TextLabel")
		lbl.Size = UDim2.fromScale(1, 1)
		lbl.BackgroundColor3 = Color3.fromRGB(9, 13, 24)
		lbl.BackgroundTransparency = 0.14
		lbl.TextColor3 = Color3.fromRGB(250, 204, 21)
		lbl.Font = Enum.Font.GothamBold
		lbl.TextScaled = true
		lbl.Text = badgeText
		lbl.Parent = gui
		gui.Parent = head
	end

	model.PrimaryPart = torso
	model.Parent = Restaurant
	return model
end

bindPrompt(StaffPart, "Hire Kitchen Crew Chef (120 SAR)", "Arbish Staff Kiosk", function(player)
	if hiredCount >= #ArbishMenu.Workers then
		StatusEvent:FireClient(player, "TOAST", "Full kitchen crew already hired!")
		return
	end
	local stats = player:FindFirstChild("leaderstats")
	local nextWorker = ArbishMenu.Workers[hiredCount + 1]
	if stats and stats.SAR.Value < nextWorker.Cost then
		StatusEvent:FireClient(player, "TOAST", ("Need %d SAR to hire %s!"):format(nextWorker.Cost, nextWorker.Name))
		return
	end
	if stats then stats.SAR.Value -= nextWorker.Cost end
	hiredCount += 1
	local offsetX = -10 + (hiredCount - 1) * 6.5
	spawnR6CharacterVisual(
		nextWorker.Name,
		Vector3.new(offsetX, 3.2, -20),
		nextWorker.Color,
		Color3.fromRGB(24, 24, 27),
		nextWorker.Name .. " (Auto Crew)"
	)
	StatusEvent:FireAllClients("TOAST", ("Hired %s! Kitchen passive tips activated!"):format(nextWorker.Name))
end)

local function spawnWalkInCustomer()
	if activeWalkIn then return end
	local order = ArbishMenu.PickRandomOrder()
	local shirt = Color3.fromHSV(math.random(), 0.65, 0.88)
	local model = spawnR6CharacterVisual(
		"MakkahGuest",
		CounterPart.Position + Vector3.new(0, 1.5, 6.2),
		shirt,
		Color3.fromRGB(30, 41, 59),
		"Walk-In: " .. order.Name .. " (" .. order.PriceSAR .. " SAR)"
	)
	activeWalkIn = { model = model, order = order }
	broadcastCurrentOrders()
end

local function spawnDriveThruCar()
	if activeDriveThru then return end
	local order = ArbishMenu.PickRandomOrder()
	local car = Instance.new("Model")
	car.Name = "DriveThruCustomerCar"

	local body = Instance.new("Part")
	body.Size = Vector3.new(7.5, 2.4, 14)
	body.Anchored = true
	body.Material = Enum.Material.SmoothPlastic
	body.Reflectance = 0.28
	body.Color = Color3.fromHSV(math.random(), 0.72, 0.85)
	body.Position = DriveThruPart.Position + Vector3.new(-7.5, -1.2, 0)
	body.Parent = car

	local cabin = Instance.new("Part")
	cabin.Size = Vector3.new(6.8, 1.9, 7.2)
	cabin.Anchored = true
	cabin.Material = Enum.Material.Glass
	cabin.Transparency = 0.35
	cabin.Color = Color3.fromRGB(186, 230, 253)
	cabin.Position = body.Position + Vector3.new(0, 2.1, 0)
	cabin.Parent = car

	local gui = Instance.new("BillboardGui")
	gui.Size = UDim2.fromOffset(250, 56)
	gui.StudsOffset = Vector3.new(0, 3.6, 0)
	gui.AlwaysOnTop = true
	local lbl = Instance.new("TextLabel")
	lbl.Size = UDim2.fromScale(1, 1)
	lbl.BackgroundColor3 = Color3.fromRGB(15, 23, 42)
	lbl.BackgroundTransparency = 0.14
	lbl.TextColor3 = Color3.fromRGB(56, 189, 248)
	lbl.Font = Enum.Font.GothamBold
	lbl.TextScaled = true
	lbl.Text = "Drive-Thru: " .. order.Name .. " (+" .. (order.PriceSAR + 6) .. " SAR)"
	lbl.Parent = gui
	gui.Parent = cabin

	car.Parent = Restaurant
	activeDriveThru = { model = car, order = order }
	broadcastCurrentOrders()
end

JumpEvent.OnServerEvent:Connect(function(player, stationId)
	local dest = StationLocations[stationId]
	local char = player.Character
	local root = char and char:FindFirstChild("HumanoidRootPart")
	if dest and root then
		root.CFrame = CFrame.new(dest)
	end
end)

Players.PlayerAdded:Connect(function(player)
	local leaderstats = Instance.new("Folder")
	leaderstats.Name = "leaderstats"
	leaderstats.Parent = player

	local sar = Instance.new("IntValue")
	sar.Name = "SAR"
	sar.Value = 50
	sar.Parent = leaderstats

	local orders = Instance.new("IntValue")
	orders.Name = "Orders"
	orders.Value = 0
	orders.Parent = leaderstats

	local streak = Instance.new("IntValue")
	streak.Name = "Streak"
	streak.Value = 0
	streak.Parent = leaderstats

	player.CharacterAdded:Connect(function()
		playerTools[player] = nil
		task.wait(0.35)
		StatusEvent:FireClient(player, "HELD", "Hands Empty")
		broadcastCurrentOrders(player)
	end)
end)

Players.PlayerRemoving:Connect(function(player)
	playerTools[player] = nil
end)

task.spawn(function()
	local tickCount = 0
	while true do
		tickCount += 1
		if not activeWalkIn then
			spawnWalkInCustomer()
		end
		if not activeDriveThru and tickCount % 4 == 0 then
			spawnDriveThruCar()
		end
		if hiredCount > 0 and tickCount % 5 == 0 then
			for _, p in ipairs(Players:GetPlayers()) do
				local stats = p:FindFirstChild("leaderstats")
				if stats then
					stats.SAR.Value += hiredCount * 4
				end
			end
		end
		Lighting.ClockTime = (Lighting.ClockTime + 0.03) % 24
		task.wait(2)
	end
end)
`;

export const ROBLOX_CLIENT_SCRIPT_LUA = `--[[
  ArbishClientHud (StarterPlayer -> StarterPlayerScripts -> LocalScript: "ArbishClientHud")
  My Shift at Arbish Bites Ultra Roblox HUD: Top Order Slips, Station [1]-[8] Hotbar & Held Tray
]]

local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local UserInputService = game:GetService("UserInputService")

local player = Players.LocalPlayer
local playerGui = player:WaitForChild("PlayerGui")
local StatusEvent = ReplicatedStorage:WaitForChild("ArbishStatusEvent")
local JumpEvent = ReplicatedStorage:WaitForChild("ArbishJumpStationEvent")

local screenGui = Instance.new("ScreenGui")
screenGui.Name = "ArbishBitesUltraHud"
screenGui.ResetOnSpawn = false
screenGui.Parent = playerGui

local topCard = Instance.new("Frame")
topCard.Size = UDim2.fromOffset(390, 88)
topCard.Position = UDim2.new(0, 16, 0, 14)
topCard.BackgroundColor3 = Color3.fromRGB(9, 13, 24)
topCard.BackgroundTransparency = 0.14
topCard.BorderSizePixel = 0
topCard.Parent = screenGui

local topCorner = Instance.new("UICorner")
topCorner.CornerRadius = UDim.new(0, 10)
topCorner.Parent = topCard

local topStroke = Instance.new("UIStroke")
topStroke.Color = Color3.fromRGB(56, 189, 248)
topStroke.Thickness = 1.5
topStroke.Transparency = 0.45
topStroke.Parent = topCard

local title = Instance.new("TextLabel")
title.Size = UDim2.new(1, -20, 0, 24)
title.Position = UDim2.fromOffset(12, 6)
title.BackgroundTransparency = 1
title.TextXAlignment = Enum.TextXAlignment.Left
title.Font = Enum.Font.GothamBlack
title.TextSize = 14
title.TextColor3 = Color3.fromRGB(248, 113, 113)
title.Text = "MY SHIFT AT ARBISH BITES · ULTRA ROBLOX"
title.Parent = topCard

local walkInLabel = Instance.new("TextLabel")
walkInLabel.Size = UDim2.new(1, -20, 0, 22)
walkInLabel.Position = UDim2.fromOffset(12, 32)
walkInLabel.BackgroundTransparency = 1
walkInLabel.TextXAlignment = Enum.TextXAlignment.Left
walkInLabel.Font = Enum.Font.GothamBold
walkInLabel.TextSize = 13
walkInLabel.TextColor3 = Color3.fromRGB(250, 204, 21)
walkInLabel.Text = "Walk-In: Waiting..."
walkInLabel.Parent = topCard

local driveThruLabel = Instance.new("TextLabel")
driveThruLabel.Size = UDim2.new(1, -20, 0, 22)
driveThruLabel.Position = UDim2.fromOffset(12, 56)
driveThruLabel.BackgroundTransparency = 1
driveThruLabel.TextXAlignment = Enum.TextXAlignment.Left
driveThruLabel.Font = Enum.Font.GothamBold
driveThruLabel.TextSize = 13
driveThruLabel.TextColor3 = Color3.fromRGB(56, 189, 248)
driveThruLabel.Text = "Drive-Thru: Clear"
driveThruLabel.Parent = topCard

local hotbar = Instance.new("Frame")
hotbar.Size = UDim2.fromOffset(720, 44)
hotbar.Position = UDim2.new(0.5, -360, 1, -56)
hotbar.BackgroundColor3 = Color3.fromRGB(9, 13, 24)
hotbar.BackgroundTransparency = 0.14
hotbar.BorderSizePixel = 0
hotbar.Parent = screenGui

local hotbarCorner = Instance.new("UICorner")
hotbarCorner.CornerRadius = UDim.new(0, 8)
hotbarCorner.Parent = hotbar

local layout = Instance.new("UIListLayout")
layout.FillDirection = Enum.FillDirection.Horizontal
layout.HorizontalAlignment = Enum.HorizontalAlignment.Center
layout.VerticalAlignment = Enum.VerticalAlignment.Center
layout.Padding = UDim.new(0, 6)
layout.Parent = hotbar

local stations = {
	{ id = "grill", label = "[1] Grill", key = Enum.KeyCode.One },
	{ id = "fryer", label = "[2] Fryer", key = Enum.KeyCode.Two },
	{ id = "drinks", label = "[3] Drinks", key = Enum.KeyCode.Three },
	{ id = "prep", label = "[4] Prep", key = Enum.KeyCode.Four },
	{ id = "counter", label = "[5] Counter", key = Enum.KeyCode.Five },
	{ id = "drivethru", label = "[6] Drive-Thru", key = Enum.KeyCode.Six },
	{ id = "loft", label = "[7] Loft 2F", key = Enum.KeyCode.Seven },
	{ id = "outside", label = "[8] Plaza", key = Enum.KeyCode.Eight },
}

for _, st in ipairs(stations) do
	local btn = Instance.new("TextButton")
	btn.Size = UDim2.fromOffset(82, 32)
	btn.BackgroundColor3 = Color3.fromRGB(24, 32, 48)
	btn.TextColor3 = Color3.fromRGB(241, 245, 249)
	btn.Font = Enum.Font.GothamBold
	btn.TextSize = 11
	btn.Text = st.label
	btn.Parent = hotbar
	local c = Instance.new("UICorner")
	c.CornerRadius = UDim.new(0, 6)
	c.Parent = btn
	btn.MouseButton1Click:Connect(function()
		JumpEvent:FireServer(st.id)
	end)
end

UserInputService.InputBegan:Connect(function(input, gp)
	if gp then return end
	for _, st in ipairs(stations) do
		if input.KeyCode == st.key then
			JumpEvent:FireServer(st.id)
		end
	end
end)

local heldBadge = Instance.new("TextLabel")
heldBadge.Size = UDim2.fromOffset(290, 34)
heldBadge.Position = UDim2.new(0.5, -145, 1, -98)
heldBadge.BackgroundColor3 = Color3.fromRGB(9, 13, 24)
heldBadge.BackgroundTransparency = 0.14
heldBadge.Font = Enum.Font.GothamBold
heldBadge.TextSize = 14
heldBadge.TextColor3 = Color3.fromRGB(255, 255, 255)
heldBadge.Text = "Held: Hands Empty"
heldBadge.Parent = screenGui

local heldCorner = Instance.new("UICorner")
heldCorner.CornerRadius = UDim.new(0, 8)
heldCorner.Parent = heldBadge

local toastLabel = Instance.new("TextLabel")
toastLabel.Size = UDim2.fromOffset(480, 38)
toastLabel.Position = UDim2.new(0.5, -240, 0, 112)
toastLabel.BackgroundColor3 = Color3.fromRGB(16, 185, 129)
toastLabel.BackgroundTransparency = 1
toastLabel.TextTransparency = 1
toastLabel.Font = Enum.Font.GothamBold
toastLabel.TextSize = 14
toastLabel.TextColor3 = Color3.fromRGB(255, 255, 255)
toastLabel.Text = ""
toastLabel.Parent = screenGui

local toastCorner = Instance.new("UICorner")
toastCorner.CornerRadius = UDim.new(0, 8)
toastCorner.Parent = toastLabel

local toastToken = 0
StatusEvent.OnClientEvent:Connect(function(kind, payload)
	if kind == "ORDERS" and type(payload) == "table" then
		walkInLabel.Text = "Walk-In: " .. tostring(payload.walkIn or "Waiting...")
		driveThruLabel.Text = "Drive-Thru: " .. tostring(payload.driveThru or "Clear")
	elseif kind == "HELD" then
		heldBadge.Text = "Held: " .. tostring(payload)
	elseif kind == "TOAST" then
		toastToken += 1
		local myToken = toastToken
		toastLabel.Text = tostring(payload)
		toastLabel.BackgroundTransparency = 0.1
		toastLabel.TextTransparency = 0
		task.delay(3, function()
			if toastToken == myToken then
				toastLabel.BackgroundTransparency = 1
				toastLabel.TextTransparency = 1
			end
		end)
	end
end)
`;

function escapeXml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeCdata(raw: string): string {
  return raw.replace(/]]>/g, ']]]]><![CDATA[>');
}

function partXml(opts: {
  name: string;
  size: [number, number, number];
  pos: [number, number, number];
  color: [number, number, number];
  material?: number;
  shape?: 0 | 1 | 2; // 0=Ball, 1=Block, 2=Cylinder (axis X)
  uprightCylinder?: boolean;
  reflectance?: number;
  transparency?: number;
  anchored?: boolean;
  canCollide?: boolean;
  className?: 'Part' | 'VehicleSeat';
  childrenXml?: string;
}): string {
  const [sx, sy, sz] = opts.size;
  const [px, py, pz] = opts.pos;
  const [r, g, b] = opts.color;
  const mat = opts.material ?? 272;
  const shape = opts.shape ?? 1;
  const refl = opts.reflectance ?? 0;
  const trans = opts.transparency ?? 0;
  const anchored = opts.anchored ?? true;
  const canCollide = opts.canCollide ?? true;
  const cls = opts.className ?? 'Part';

  const rotMatrix = opts.uprightCylinder
    ? `<R00>0</R00><R01>-1</R01><R02>0</R02>
          <R10>1</R10><R11>0</R11><R12>0</R12>
          <R20>0</R20><R21>0</R21><R22>1</R22>`
    : `<R00>1</R00><R01>0</R01><R02>0</R02>
          <R10>0</R10><R11>1</R11><R12>0</R12>
          <R20>0</R20><R21>0</R21><R22>1</R22>`;

  return `<Item class="${cls}">
      <Properties>
        <string name="Name">${escapeXml(opts.name)}</string>
        <bool name="Anchored">${anchored ? 'true' : 'false'}</bool>
        <bool name="CanCollide">${canCollide ? 'true' : 'false'}</bool>
        <Color3uint8 name="Color3uint8">${((0xff << 24) | ((r & 0xff) << 16) | ((g & 0xff) << 8) | (b & 0xff)) >>> 0}</Color3uint8>
        <token name="Material">${mat}</token>
        <token name="shape">${shape}</token>
        <float name="Reflectance">${refl}</float>
        <float name="Transparency">${trans}</float>
        <Vector3 name="size"><X>${sx}</X><Y>${sy}</Y><Z>${sz}</Z></Vector3>
        <CoordinateFrame name="CFrame">
          <X>${px}</X><Y>${py}</Y><Z>${pz}</Z>
          ${rotMatrix}
        </CoordinateFrame>
      </Properties>
      ${opts.childrenXml ?? ''}
    </Item>`;
}

function pointLightXml(opts: {
  name: string;
  color: [number, number, number];
  brightness: number;
  range: number;
  shadows?: boolean;
}): string {
  const [r, g, b] = opts.color;
  return `<Item class="PointLight">
      <Properties>
        <string name="Name">${escapeXml(opts.name)}</string>
        <Color3 name="Color"><R>${(r / 255).toFixed(3)}</R><G>${(g / 255).toFixed(3)}</G><B>${(b / 255).toFixed(3)}</B></Color3>
        <float name="Brightness">${opts.brightness}</float>
        <float name="Range">${opts.range}</float>
        <bool name="Shadows">${opts.shadows ? 'true' : 'false'}</bool>
      </Properties>
    </Item>`;
}

function surfaceSignXml(
  text: string,
  bgColor?: [number, number, number],
  textColor?: [number, number, number]
): string {
  const [r, g, b] = bgColor ?? [15, 23, 42];
  const [tr, tg, tb] = textColor ?? [255, 255, 255];
  const makeFace = (faceToken: number, name: string) => `<Item class="SurfaceGui">
      <Properties>
        <string name="Name">${name}</string>
        <token name="Face">${faceToken}</token>
        <float name="LightInfluence">0.08</float>
      </Properties>
      <Item class="TextLabel">
        <Properties>
          <string name="Name">Title</string>
          <UDim2 name="Size"><XS>1</XS><XO>0</XO><YS>1</YS><YO>0</YO></UDim2>
          <Color3 name="BackgroundColor3"><R>${(r / 255).toFixed(3)}</R><G>${(g / 255).toFixed(3)}</G><B>${(b / 255).toFixed(3)}</B></Color3>
          <float name="BackgroundTransparency">0.04</float>
          <Color3 name="TextColor3"><R>${(tr / 255).toFixed(3)}</R><G>${(tg / 255).toFixed(3)}</G><B>${(tb / 255).toFixed(3)}</B></Color3>
          <bool name="TextScaled">true</bool>
          <string name="Text">${escapeXml(text)}</string>
        </Properties>
      </Item>
    </Item>`;
  return `${makeFace(2, 'SignGuiFront')}\n      ${makeFace(5, 'SignGuiBack')}`;
}

function flutedColumnXml(name: string, x: number, z: number, height: number): string {
  const parts: string[] = [
    partXml({
      name: `${name}_Base`,
      size: [3.8, 1.2, 3.2],
      pos: [x, 0.6, z],
      color: [227, 216, 200],
      material: 1376,
    }),
    partXml({
      name: `${name}_Shaft`,
      size: [2.8, height, 2.2],
      pos: [x, 1.2 + height * 0.5, z],
      color: [227, 216, 200],
      material: 1376,
    }),
    partXml({
      name: `${name}_Capital`,
      size: [3.8, 1.8, 3.2],
      pos: [x, 1.2 + height + 0.9, z],
      color: [227, 216, 200],
      material: 1376,
    }),
  ];
  for (let f = -1; f <= 1; f++) {
    parts.push(
      partXml({
        name: `${name}_Flute${f + 2}`,
        size: [0.35, height - 0.5, 0.35],
        pos: [x + f * 0.75, 1.2 + height * 0.5, z + 1.15],
        color: [215, 202, 184],
        material: 1376,
      })
    );
  }
  return parts.join('\n      ');
}

function palmTreeXml(name: string, x: number, z: number): string {
  return [
    partXml({
      name: `${name}_Planter`,
      size: [5.5, 1.2, 5.5],
      pos: [x, 0.6, z],
      color: [68, 64, 60],
      material: 1376,
    }),
    partXml({
      name: `${name}_Trunk`,
      size: [18, 2.2, 2.2],
      pos: [x, 10, z],
      color: [120, 82, 48],
      material: 512,
      shape: 2,
      uprightCylinder: true,
    }),
    partXml({
      name: `${name}_Fronds1`,
      size: [12, 1.2, 3.6],
      pos: [x, 19.5, z],
      color: [22, 163, 74],
      material: 1280,
    }),
    partXml({
      name: `${name}_Fronds2`,
      size: [3.6, 1.2, 12],
      pos: [x, 19.5, z],
      color: [21, 128, 61],
      material: 1280,
    }),
  ].join('\n      ');
}

function neighborPlazaBayXml(opts: {
  id: string;
  x: number;
  title: string;
  wallColor: [number, number, number];
  signBg: [number, number, number];
  signTextColor?: [number, number, number];
}): string {
  const zFront = 15;
  return `<Item class="Model">
      <Properties><string name="Name">${escapeXml(opts.id)}</string></Properties>
      ${partXml({
        name: `${opts.id}_Floor`,
        size: [34, 0.6, 38],
        pos: [opts.x, 0.05, -4],
        color: [45, 48, 56],
        material: 1376,
      })}
      ${partXml({
        name: `${opts.id}_Back`,
        size: [34, 24, 1.5],
        pos: [opts.x, 12, -23],
        color: opts.wallColor,
        material: 816,
      })}
      ${partXml({
        name: `${opts.id}_Roof`,
        size: [35, 1.8, 39],
        pos: [opts.x, 24.9, -4],
        color: [22, 25, 32],
      })}
      ${partXml({
        name: `${opts.id}_Fascia`,
        size: [32, 4.4, 1.6],
        pos: [opts.x, 20.8, zFront + 0.4],
        color: [16, 18, 22],
      })}
      ${partXml({
        name: `${opts.id}_Sign`,
        size: [28, 3.2, 0.6],
        pos: [opts.x, 20.8, zFront + 1.3],
        color: opts.signBg,
        material: 288,
        childrenXml: surfaceSignXml(opts.title, opts.signBg, opts.signTextColor),
      })}
      ${partXml({
        name: `${opts.id}_Glass`,
        size: [31, 17, 0.45],
        pos: [opts.x, 8.5, zFront],
        color: [186, 230, 253],
        material: 1536,
        reflectance: 0.25,
        transparency: 0.62,
      })}
      ${partXml({
        name: `${opts.id}_Counter`,
        size: [18, 3.4, 3],
        pos: [opts.x, 1.7, -4],
        color: [30, 41, 59],
        material: 1376,
      })}
      ${partXml({
        name: `${opts.id}_InteriorLamp`,
        size: [8, 0.4, 2],
        pos: [opts.x, 22, 0],
        color: [254, 243, 199],
        material: 288,
        childrenXml: pointLightXml({
          name: `${opts.id}_Light`,
          color: [255, 228, 181],
          brightness: 1.8,
          range: 36,
        }),
      })}
    </Item>`;
}

export function buildRobloxPlaceRbxlx(options?: { restaurantName?: string }): string {
  const brand = (options?.restaurantName || 'ARBISH BITES').toUpperCase();

  // Giant Makkah Ground Plane (1800 x 1800 studs - zero floating island in sky!)
  const terrainBaseItems = [
    partXml({
      name: 'MakkahDesertTerrain',
      size: [1800, 4, 1800],
      pos: [0, -2.5, 0],
      color: [198, 174, 138],
      material: 832,
    }),
    // Distant Makkah Granite Ridge Hills around horizon
    partXml({
      name: 'NorthMakkahRidge',
      size: [1800, 68, 140],
      pos: [0, 32, -780],
      color: [148, 132, 114],
      material: 784,
    }),
    partXml({
      name: 'WestMakkahRidge',
      size: [140, 56, 1600],
      pos: [-780, 26, 0],
      color: [148, 132, 114],
      material: 784,
    }),
    partXml({
      name: 'EastMakkahRidge',
      size: [140, 52, 1600],
      pos: [780, 24, 0],
      color: [148, 132, 114],
      material: 784,
    }),

    // Expanded Naseem Square Promenade + Sidewalk + Makkah 8-Lane Expressway
    partXml({
      name: 'NaseemPlazaPromenade',
      size: [620, 0.7, 36],
      pos: [0, -0.15, 26],
      color: [176, 164, 148],
      material: 1376,
      reflectance: 0.06,
    }),
    partXml({
      name: 'MakkahExpressway',
      size: [1400, 0.8, 72],
      pos: [0, -0.3, 80],
      color: [28, 32, 40],
      material: 800,
      reflectance: 0.08,
    }),
    partXml({
      name: 'HighwayMedianBarrier',
      size: [1400, 1.4, 2.2],
      pos: [0, 0.7, 80],
      color: [226, 232, 240],
      material: 800,
    }),
    partXml({
      name: 'HighwayYellowLine',
      size: [1400, 0.25, 0.9],
      pos: [0, 0.15, 76],
      color: [250, 204, 21],
      material: 288,
    }),
    partXml({
      name: 'OppositePlazaSidewalk',
      size: [620, 0.7, 32],
      pos: [0, -0.15, 132],
      color: [168, 156, 140],
      material: 1376,
    }),
    // Rear Service Parking Lot behind Arbish Bites
    partXml({
      name: 'RearParkingLot',
      size: [190, 0.6, 95],
      pos: [0, -0.25, -92],
      color: [38, 42, 50],
      material: 800,
    }),

    // Green Makkah Highway Overhead Sign Gantry
    partXml({
      name: 'GantryLegLeft',
      size: [2.2, 28, 2.2],
      pos: [-58, 14, 42],
      color: [148, 163, 184],
      material: 1088,
    }),
    partXml({
      name: 'GantryLegRight',
      size: [2.2, 28, 2.2],
      pos: [58, 14, 42],
      color: [148, 163, 184],
      material: 1088,
    }),
    partXml({
      name: 'GantryCrossBeam',
      size: [120, 2.2, 2.2],
      pos: [0, 27, 42],
      color: [148, 163, 184],
      material: 1088,
    }),
    partXml({
      name: 'SaudiHighwaySign',
      size: [56, 9, 1],
      pos: [0, 26, 43.2],
      color: [21, 128, 61],
      material: 288,
      childrenXml: surfaceSignXml('MAKKAH AL-MUKARRAMAH · AL-NASEEM SQUARE ↓', [21, 128, 61]),
    }),

    `<Item class="SpawnLocation">
      <Properties>
        <string name="Name">PlayerSpawn</string>
        <bool name="Anchored">true</bool>
        <Vector3 name="size"><X>8</X><Y>1</Y><Z>8</Z></Vector3>
        <Color3uint8 name="Color3uint8">4280248224</Color3uint8>
        <CoordinateFrame name="CFrame">
          <X>0</X><Y>0.5</Y><Z>26</Z>
          <R00>1</R00><R01>0</R01><R02>0</R02>
          <R10>0</R10><R11>1</R11><R12>0</R12>
          <R20>0</R20><R21>0</R21><R22>1</R22>
        </CoordinateFrame>
      </Properties>
    </Item>`,
  ];

  // Continuous Classical Naseem Square Columns & Entablature Cornice (11 Bays)
  const plazaColumns: string[] = [];
  [-195, -158, -121, -84, -47, -21, 21, 47, 84, 121, 158, 195].forEach((cx, idx) => {
    plazaColumns.push(flutedColumnXml(`PlazaCol${idx}`, cx, 15.6, 22));
  });
  plazaColumns.push(
    partXml({
      name: 'ContinuousCorniceCrown',
      size: [402, 2.4, 3.6],
      pos: [0, 26.2, 15.8],
      color: [227, 216, 200],
      material: 1376,
    })
  );

  // Palm Trees & Streetlamps lining Makkah Expressway
  const streetDecor: string[] = [];
  [-170, -115, -62, 62, 115, 170].forEach((px, idx) => {
    streetDecor.push(palmTreeXml(`NaseemPalm${idx}`, px, 35));
    streetDecor.push(
      partXml({
        name: `HighwayLamp${idx}`,
        size: [1.2, 24, 1.2],
        pos: [px + 14, 12, 42],
        color: [30, 41, 59],
        material: 1088,
        childrenXml: pointLightXml({
          name: `StreetLight${idx}`,
          color: [253, 224, 152],
          brightness: 2.2,
          range: 56,
        }),
      })
    );
  });

  // =========================================================================
  // REAL TWO-STORY ARBISH BITES FLAGSHIP BUILDING (EXACT LAYOUT & LOOK)
  // =========================================================================
  const arbishRestaurantModel = `<Item class="Model">
      <Properties><string name="Name">ArbishRestaurant</string></Properties>
      <!-- Main Ground Dining Checkered Floor & Kitchen Commercial Floor -->
      ${partXml({
        name: 'DiningFloor',
        size: [40, 0.6, 30],
        pos: [0, 0.1, 0],
        color: [238, 230, 216],
        material: 1376,
        reflectance: 0.14,
      })}
      ${partXml({
        name: 'KitchenFloor',
        size: [40, 0.6, 28],
        pos: [0, 0.12, -29],
        color: [203, 213, 225],
        material: 1376,
        reflectance: 0.1,
      })}

      <!-- Tall 2-Story Architectural Walls & Second Floor Mezzanine Loft -->
      ${partXml({
        name: 'LeftWall',
        size: [1.6, 26, 58],
        pos: [-20.5, 13, -14],
        color: [248, 245, 240],
        material: 816,
      })}
      ${partXml({
        name: 'RightWall',
        size: [1.6, 26, 58],
        pos: [20.5, 13, -14],
        color: [248, 245, 240],
        material: 816,
      })}
      ${partXml({
        name: 'BackWall',
        size: [42, 26, 1.6],
        pos: [0, 13, -43.5],
        color: [248, 245, 240],
        material: 816,
      })}
      ${partXml({
        name: 'KitchenDividerWallLeft',
        size: [14, 13, 1.2],
        pos: [-13, 6.5, -15],
        color: [241, 245, 249],
        material: 816,
      })}
      ${partXml({
        name: 'Roof',
        size: [44, 1.8, 60],
        pos: [0, 26.8, -14],
        color: [20, 22, 28],
      })}

      <!-- Second Floor Mezzanine Deck (2F Loft Seating) + Staircase -->
      ${partXml({
        name: 'SecondFloorLoftDeck',
        size: [39, 1.2, 26],
        pos: [0, 13.6, -2],
        color: [228, 220, 206],
        material: 1376,
      })}
      ${partXml({
        name: 'LoftGlassRailing',
        size: [28, 3.6, 0.4],
        pos: [-5, 16, 10.6],
        color: [186, 230, 253],
        material: 1536,
        transparency: 0.55,
      })}
      ${partXml({
        name: 'LoftTable1',
        size: [5.5, 2.8, 5.5],
        pos: [-10, 15.6, -2],
        color: [146, 64, 14],
        material: 512,
      })}
      ${partXml({
        name: 'LoftTable2',
        size: [5.5, 2.8, 5.5],
        pos: [6, 15.6, -2],
        color: [146, 64, 14],
        material: 512,
      })}
      ${partXml({
        name: 'StairStep1',
        size: [5.5, 3, 5],
        pos: [16, 1.5, 6],
        color: [226, 232, 240],
        material: 1376,
      })}
      ${partXml({
        name: 'StairStep2',
        size: [5.5, 6, 5],
        pos: [16, 3, 1],
        color: [226, 232, 240],
        material: 1376,
      })}
      ${partXml({
        name: 'StairStep3',
        size: [5.5, 9, 5],
        pos: [16, 4.5, -4],
        color: [226, 232, 240],
        material: 1376,
      })}
      ${partXml({
        name: 'StairStep4',
        size: [5.5, 12, 5],
        pos: [16, 6, -9],
        color: [226, 232, 240],
        material: 1376,
      })}

      <!-- Iconic Front Facade: Matte-Black Fascia + Neon ARBISH BITES Marquee + Canopy + Blue/Red Uplight Columns -->
      ${partXml({
        name: 'ArbishBlackFascia',
        size: [39, 5.2, 1.8],
        pos: [0, 21.6, 15.4],
        color: [16, 18, 22],
      })}
      ${partXml({
        name: 'ArbishRoofSign',
        size: [32, 3.8, 0.7],
        pos: [0, 21.6, 16.5],
        color: [220, 38, 38],
        material: 288,
        childrenXml: surfaceSignXml(`${brand} · MAKKAH`, [220, 38, 38]),
      })}
      ${partXml({
        name: 'StorefrontCanopy',
        size: [39, 0.8, 6.5],
        pos: [0, 17.8, 18.2],
        color: [17, 24, 39],
        material: 1088,
      })}
      ${partXml({
        name: 'CanopyBlueLED',
        size: [38, 0.35, 0.4],
        pos: [0, 17.35, 21.2],
        color: [59, 130, 246],
        material: 288,
      })}
      ${partXml({
        name: 'LeftBlueFloodlight',
        size: [1.5, 1.2, 1.5],
        pos: [-21, 1.8, 17.4],
        color: [59, 130, 246],
        material: 288,
        childrenXml: pointLightXml({
          name: 'BlueColumnLight',
          color: [59, 130, 246],
          brightness: 4.5,
          range: 34,
        }),
      })}
      ${partXml({
        name: 'RightRedFloodlight',
        size: [1.5, 1.2, 1.5],
        pos: [21, 1.8, 17.4],
        color: [239, 68, 68],
        material: 288,
        childrenXml: pointLightXml({
          name: 'RedColumnLight',
          color: [239, 68, 68],
          brightness: 4.5,
          range: 34,
        }),
      })}

      <!-- Panoramic Front Glass Curtain Wall & Mullions (Leaving Central Double Door Opening) -->
      ${partXml({
        name: 'GlassStorefrontLeft',
        size: [14.5, 17.5, 0.45],
        pos: [-12.2, 8.75, 15.2],
        color: [186, 230, 253],
        material: 1536,
        reflectance: 0.32,
        transparency: 0.65,
      })}
      ${partXml({
        name: 'GlassStorefrontRight',
        size: [14.5, 17.5, 0.45],
        pos: [12.2, 8.75, 15.2],
        color: [186, 230, 253],
        material: 1536,
        reflectance: 0.32,
        transparency: 0.65,
      })}
      ${partXml({
        name: 'DoorTransomGlass',
        size: [10, 7.5, 0.45],
        pos: [0, 13.75, 15.2],
        color: [186, 230, 253],
        material: 1536,
        transparency: 0.65,
      })}

      <!-- Roadside Glowing Red Pylon Totem Sign -->
      ${partXml({
        name: 'ArbishPylonPole',
        size: [2.4, 24, 2.4],
        pos: [-26, 12, 34],
        color: [22, 25, 32],
        material: 1088,
      })}
      ${partXml({
        name: 'ArbishPylonBox',
        size: [11, 7, 2],
        pos: [-26, 22, 34],
        color: [220, 38, 38],
        material: 288,
        childrenXml: surfaceSignXml(brand, [220, 38, 38]),
      })}

      <!-- Warm Interior Dining Chandeliers & Commercial Kitchen LED -->
      ${partXml({
        name: 'DiningChandelier1',
        size: [4.5, 0.5, 4.5],
        pos: [-9, 12.6, 5],
        color: [255, 241, 210],
        material: 288,
        childrenXml: pointLightXml({
          name: 'DiningLight1',
          color: [255, 224, 178],
          brightness: 2.8,
          range: 42,
          shadows: true,
        }),
      })}
      ${partXml({
        name: 'DiningChandelier2',
        size: [4.5, 0.5, 4.5],
        pos: [9, 12.6, 5],
        color: [255, 241, 210],
        material: 288,
        childrenXml: pointLightXml({
          name: 'DiningLight2',
          color: [255, 224, 178],
          brightness: 2.8,
          range: 42,
          shadows: true,
        }),
      })}
      ${partXml({
        name: 'LoftSpotlight',
        size: [14, 0.4, 2.2],
        pos: [0, 25.4, 0],
        color: [255, 247, 237],
        material: 288,
        childrenXml: pointLightXml({
          name: 'LoftLight',
          color: [255, 232, 195],
          brightness: 2.4,
          range: 44,
        }),
      })}
      ${partXml({
        name: 'KitchenLEDStrip',
        size: [22, 0.4, 2.5],
        pos: [0, 25.4, -29],
        color: [224, 242, 254],
        material: 288,
        childrenXml: pointLightXml({
          name: 'KitchenLight',
          color: [241, 245, 249],
          brightness: 3.2,
          range: 48,
          shadows: true,
        }),
      })}

      <!-- Menu TV Board, Front Order Counter, Prep Island & Kitchen Stations -->
      ${partXml({
        name: 'MenuTvBoard',
        size: [16, 4.8, 0.6],
        pos: [-2, 10.2, -16.2],
        color: [15, 23, 42],
        material: 288,
        childrenXml: surfaceSignXml('BURGERS · CRISPY FRIES · KIDS MEALS · DRINKS', [15, 23, 42]),
      })}
      ${partXml({
        name: 'OrderCounter',
        size: [18, 3.6, 3],
        pos: [-3, 1.8, -10],
        color: [24, 28, 36],
        material: 1376,
        reflectance: 0.12,
      })}
      ${partXml({
        name: 'PrepCounter',
        size: [14, 3.6, 3],
        pos: [6, 1.8, -21],
        color: [203, 213, 225],
        material: 1088,
        reflectance: 0.28,
      })}
      ${partXml({
        name: 'GrillStation',
        size: [8, 3.6, 3.6],
        pos: [-13, 1.8, -32],
        color: [51, 65, 85],
        material: 1088,
        reflectance: 0.25,
      })}
      ${partXml({
        name: 'GrillExhaustHood',
        size: [18, 4, 5],
        pos: [-8, 12, -32],
        color: [203, 213, 225],
        material: 1088,
        reflectance: 0.35,
      })}
      ${partXml({
        name: 'FryerStation',
        size: [7, 3.6, 3.6],
        pos: [-2, 1.8, -32],
        color: [234, 88, 12],
        material: 1088,
        reflectance: 0.22,
      })}
      ${partXml({
        name: 'DrinkStation',
        size: [6, 5.2, 3.2],
        pos: [10, 2.6, -32],
        color: [37, 99, 235],
        reflectance: 0.22,
      })}
      ${partXml({
        name: 'StaffKiosk',
        size: [4.5, 4.5, 2.6],
        pos: [16, 2.25, -21],
        color: [16, 185, 129],
        material: 288,
        childrenXml: surfaceSignXml('HIRE STAFF CREW', [6, 78, 59]),
      })}
      ${partXml({
        name: 'DriveThruWindow',
        size: [2, 6.5, 7.5],
        pos: [-21.4, 3.5, -20],
        color: [56, 189, 248],
        material: 1536,
        transparency: 0.45,
      })}

      <!-- Ground Dining Tables + Outdoor Sidewalk Bistro Tables -->
      ${partXml({
        name: 'DiningTable1',
        size: [5.2, 2.8, 5.2],
        pos: [-11, 1.4, 4],
        color: [146, 64, 14],
        material: 512,
      })}
      ${partXml({
        name: 'DiningTable2',
        size: [5.2, 2.8, 5.2],
        pos: [9, 1.4, 4],
        color: [146, 64, 14],
        material: 512,
      })}
      ${partXml({
        name: 'PatioBistro1',
        size: [2.6, 3.8, 3.8],
        pos: [-12, 1.3, 21.5],
        color: [220, 38, 38],
        shape: 2,
        uprightCylinder: true,
      })}
      ${partXml({
        name: 'PatioBistro2',
        size: [2.6, 3.8, 3.8],
        pos: [12, 1.3, 21.5],
        color: [220, 38, 38],
        shape: 2,
        uprightCylinder: true,
      })}
    </Item>`;

  // =========================================================================
  // NEIGHBOR PLAZA RESTAURANTS + AL-NASEEM MOSQUE + YOUR HOME + BLUE SEDAN
  // =========================================================================
  const makkahNeighborhoodModel = `<Item class="Model">
      <Properties><string name="Name">MakkahNeighborhood</string></Properties>
      ${neighborPlazaBayXml({
        id: 'AfricanaBay',
        x: -36,
        title: 'AFRICANA GRILL',
        wallColor: [240, 234, 224],
        signBg: [20, 83, 45],
      })}
      ${neighborPlazaBayXml({
        id: 'ArkCaffeeBay',
        x: 36,
        title: 'ARK CAFFEE · SPECIALTY COFFEE',
        wallColor: [232, 236, 242],
        signBg: [14, 16, 21],
        signTextColor: [56, 189, 248],
      })}
      ${neighborPlazaBayXml({
        id: 'ShawarmaBay',
        x: -74,
        title: 'MAKKAH SHAWARMA HOUSE',
        wallColor: [244, 236, 224],
        signBg: [154, 52, 18],
      })}
      ${neighborPlazaBayXml({
        id: 'KabsaBay',
        x: 74,
        title: 'NASEEM KABSA PALACE',
        wallColor: [244, 238, 228],
        signBg: [127, 29, 29],
      })}
      ${neighborPlazaBayXml({
        id: 'BakeryBay',
        x: 112,
        title: 'AL-NASEEM BAKERY & SWEETS',
        wallColor: [245, 240, 230],
        signBg: [161, 98, 7],
      })}

      <!-- Grand Al-Naseem Mosque (West Plaza Landmark with Real Sphere Dome & Tall Minaret) -->
      ${partXml({
        name: 'MosqueMainHall',
        size: [54, 26, 48],
        pos: [-148, 13, -12],
        color: [246, 240, 226],
        material: 1376,
      })}
      ${partXml({
        name: 'MosqueCourtyard',
        size: [58, 0.8, 32],
        pos: [-148, 0.4, 24],
        color: [236, 228, 212],
        material: 1376,
      })}
      ${partXml({
        name: 'MosqueMainDome',
        size: [28, 22, 28],
        pos: [-148, 33, -12],
        color: [16, 185, 129],
        material: 1376,
        shape: 0,
        reflectance: 0.22,
      })}
      ${partXml({
        name: 'MosqueDomeSpire',
        size: [10, 1.2, 1.2],
        pos: [-148, 48, -12],
        color: [250, 204, 21],
        material: 288,
        shape: 2,
        uprightCylinder: true,
      })}
      ${partXml({
        name: 'MosqueMinaretShaft',
        size: [64, 6.5, 6.5],
        pos: [-116, 32, 8],
        color: [246, 240, 226],
        material: 1376,
        shape: 2,
        uprightCylinder: true,
      })}
      ${partXml({
        name: 'MosqueMinaretBalcony',
        size: [3, 9.5, 9.5],
        pos: [-116, 52, 8],
        color: [16, 185, 129],
        shape: 2,
        uprightCylinder: true,
      })}
      ${partXml({
        name: 'MosqueMinaretLight',
        size: [2, 2, 2],
        pos: [-116, 56, 8],
        color: [253, 224, 152],
        material: 288,
        childrenXml: pointLightXml({
          name: 'MinaretBeacon',
          color: [253, 224, 152],
          brightness: 2.5,
          range: 70,
        }),
      })}

      <!-- Opposite Highway AlBaik Competitor Restaurant -->
      ${partXml({
        name: 'AlBaikBuilding',
        size: [48, 22, 34],
        pos: [120, 11, 160],
        color: [245, 245, 245],
        material: 816,
      })}
      ${partXml({
        name: 'AlBaikSign',
        size: [40, 6, 1.2],
        pos: [120, 19, 142],
        color: [220, 38, 38],
        material: 288,
        childrenXml: surfaceSignXml('ALBAIK · MAKKAH', [220, 38, 38]),
      })}

      <!-- Your Makkah Apartment House & Garage (East Highway) -->
      ${partXml({
        name: 'YourMakkahHouse',
        size: [44, 18, 34],
        pos: [210, 9, -8],
        color: [232, 222, 206],
        material: 816,
      })}
      ${partXml({
        name: 'YourHouseSign',
        size: [32, 4.5, 0.8],
        pos: [210, 16, 9.4],
        color: [15, 23, 42],
        material: 288,
        childrenXml: surfaceSignXml('YOUR MAKKAH HOME · GARAGE', [15, 23, 42]),
      })}

      <!-- Detailed Multi-Part Blue Sports Sedan (Wheels, Cabin, Headlights & Taillights) -->
      <Item class="Model">
        <Properties><string name="Name">PlayerBlueSedan</string></Properties>
        ${partXml({
          name: 'CarChassisSeat',
          className: 'VehicleSeat',
          size: [9, 2.2, 18],
          pos: [32, 2.2, 44],
          color: [37, 99, 235],
          reflectance: 0.35,
          anchored: true,
        })}
        ${partXml({
          name: 'CarCabin',
          size: [8.2, 2.4, 9.6],
          pos: [32, 4.4, 44],
          color: [186, 230, 253],
          material: 1536,
          reflectance: 0.4,
          transparency: 0.35,
        })}
        ${partXml({
          name: 'CarWheelFL',
          size: [1.4, 3.0, 3.0],
          pos: [27.3, 1.5, 50],
          color: [24, 24, 27],
          shape: 2,
        })}
        ${partXml({
          name: 'CarWheelFR',
          size: [1.4, 3.0, 3.0],
          pos: [36.7, 1.5, 50],
          color: [24, 24, 27],
          shape: 2,
        })}
        ${partXml({
          name: 'CarWheelRL',
          size: [1.4, 3.0, 3.0],
          pos: [27.3, 1.5, 38],
          color: [24, 24, 27],
          shape: 2,
        })}
        ${partXml({
          name: 'CarWheelRR',
          size: [1.4, 3.0, 3.0],
          pos: [36.7, 1.5, 38],
          color: [24, 24, 27],
          shape: 2,
        })}
        ${partXml({
          name: 'CarHeadlights',
          size: [8.4, 0.8, 0.5],
          pos: [32, 2.4, 53.1],
          color: [254, 249, 195],
          material: 288,
        })}
        ${partXml({
          name: 'CarTaillights',
          size: [8.4, 0.8, 0.5],
          pos: [32, 2.4, 34.9],
          color: [239, 68, 68],
          material: 288,
        })}
      </Item>
    </Item>`;

  const workspaceItems = [
    ...terrainBaseItems,
    ...plazaColumns,
    ...streetDecor,
    arbishRestaurantModel,
    makkahNeighborhoodModel,
  ].join('\n    ');

  return `<roblox xmlns:xmime="http://www.w3.org/2005/05/xmlmime" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:noNamespaceSchemaLocation="http://www.roblox.com/roblox.xsd" version="4">
  <External>null</External>
  <External>nil</External>
  <Item class="Workspace">
    <Properties>
      <string name="Name">Workspace</string>
    </Properties>
    ${workspaceItems}
  </Item>
  <Item class="Lighting">
    <Properties>
      <string name="Name">Lighting</string>
      <token name="Technology">4</token>
      <bool name="GlobalShadows">true</bool>
      <float name="ClockTime">16.6</float>
      <float name="Brightness">2.9</float>
      <float name="ShadowSoftness">0.22</float>
      <float name="EnvironmentSpecularScale">1</float>
      <float name="EnvironmentDiffuseScale">1</float>
      <float name="ExposureCompensation">0.12</float>
      <Color3 name="Ambient"><R>0.42</R><G>0.44</G><B>0.50</B></Color3>
      <Color3 name="OutdoorAmbient"><R>0.52</R><G>0.50</G><B>0.54</B></Color3>
    </Properties>
    <Item class="Atmosphere">
      <Properties>
        <string name="Name">MakkahAtmosphere</string>
        <float name="Density">0.26</float>
        <float name="Offset">0.25</float>
        <float name="Glare">0.35</float>
        <float name="Haze">1.5</float>
        <Color3 name="Color"><R>0.85</R><G>0.88</G><B>0.96</B></Color3>
        <Color3 name="Decay"><R>0.94</R><G>0.74</G><B>0.58</B></Color3>
      </Properties>
    </Item>
    <Item class="BloomEffect">
      <Properties>
        <string name="Name">FutureBloom</string>
        <float name="Intensity">0.62</float>
        <float name="Size">24</float>
        <float name="Threshold">1.15</float>
      </Properties>
    </Item>
    <Item class="ColorCorrectionEffect">
      <Properties>
        <string name="Name">UltraShadersGrade</string>
        <float name="Brightness">0.03</float>
        <float name="Contrast">0.12</float>
        <float name="Saturation">0.16</float>
      </Properties>
    </Item>
    <Item class="SunRaysEffect">
      <Properties>
        <string name="Name">MakkahSunRays</string>
        <float name="Intensity">0.14</float>
        <float name="Spread">0.68</float>
      </Properties>
    </Item>
  </Item>
  <Item class="ReplicatedStorage">
    <Properties>
      <string name="Name">ReplicatedStorage</string>
    </Properties>
    <Item class="ModuleScript">
      <Properties>
        <string name="Name">ArbishMenu</string>
        <ProtectedString name="Source"><![CDATA[${escapeCdata(ROBLOX_MENU_MODULE_LUA)}]]></ProtectedString>
      </Properties>
    </Item>
    <Item class="RemoteEvent">
      <Properties>
        <string name="Name">ArbishStatusEvent</string>
      </Properties>
    </Item>
    <Item class="RemoteEvent">
      <Properties>
        <string name="Name">ArbishJumpStationEvent</string>
      </Properties>
    </Item>
  </Item>
  <Item class="ServerScriptService">
    <Properties>
      <string name="Name">ServerScriptService</string>
    </Properties>
    <Item class="Script">
      <Properties>
        <string name="Name">ArbishGameServer</string>
        <ProtectedString name="Source"><![CDATA[${escapeCdata(ROBLOX_SERVER_SCRIPT_LUA)}]]></ProtectedString>
      </Properties>
    </Item>
  </Item>
  <Item class="StarterPlayer">
    <Properties>
      <string name="Name">StarterPlayer</string>
    </Properties>
    <Item class="StarterPlayerScripts">
      <Properties>
        <string name="Name">StarterPlayerScripts</string>
      </Properties>
      <Item class="LocalScript">
        <Properties>
          <string name="Name">ArbishClientHud</string>
          <ProtectedString name="Source"><![CDATA[${escapeCdata(ROBLOX_CLIENT_SCRIPT_LUA)}]]></ProtectedString>
        </Properties>
      </Item>
    </Item>
  </Item>
</roblox>
`;
}

export const ROBLOX_STUDIO_README_TXT = `MY SHIFT AT ARBISH BITES — ROBLOX ULTRA EDITION
================================================

1. DOUBLE-CLICK "My Shift at Arbish Bites.rbxlx"
   Opens directly in Roblox Studio with Future Lighting & Full Makkah Map:
   - Giant 1,800 x 1,800 Makkah desert horizon, granite ridges, palm trees & 8-lane Makkah Expressway
   - Exact 2-Story Arbish Bites Flagship: fluted limestone columns with Blue & Red uplights, black fascia,
     glowing roof marquee, steel canopy, 2nd-floor Mezzanine Loft + stairs, Kitchen, Grill, Fryer, Drink bar & Drive-Thru
   - Full Naseem Square Plaza (Africana, Ark Caffee, Makkah Shawarma, Kabsa Palace, Bakery, AlBaik)
   - Grand Al-Naseem Mosque (courtyard, emerald dome & tall minaret) + Your Makkah House + Blue Sedan

2. PRESS F5 (PLAY) IN ROBLOX STUDIO
   Use keys [1]-[8] or walk to Grill / Fryer / Drinks / Prep / Counter / Drive-Thru / 2F Loft!

3. PUBLISH TO ROBLOX
   File -> Publish to Roblox As... to play multiplayer with friends!
`;
