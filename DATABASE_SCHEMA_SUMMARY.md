# Test Database "test" Schema Summary

## ✅ Connection Status
- **Database**: test
- **PostgreSQL Version**: 15.15
- **Connection**: Successful

## 📊 Database Overview
- **Total Tables**: 36 tables
- **Total Records**: ~43,000+ rows across all tables

## 📋 Major Tables

### 1. **Projects** (15 rows)
- Project management with capabilities
- Fields: proj_name, proj_details, customer, tags

### 2. **Users** (55 rows)
- User authentication with Firebase
- Fields: FirebaseUid, Name, Email, Phone, TeamId, RoleId

### 3. **WorkOrders** (186 rows)
- Work order management
- Fields: CapabilityId, Area, Status, ProjectId

### 4. **WorkItems** (5,515 rows)
- Individual work items linked to orders
- Fields: WorkOrderAssignmentId, ReferenceId, Status

### 5. **PlannedGatewaySites** (4,468 rows)
- Gateway installation planning
- Fields: GatewayId, WorkOrderId, Latitude, Longitude, Area

### 6. **PlannedSiteAttributes** (13,404 rows)
- Key-value attributes for planned sites
- Fields: PlannedGatewaySiteId, Key, Value

### 7. **consumer_master** (13 rows)
- Consumer/customer master data
- Fields: ConsumerNumber, MeterNumber, Name, Address

### 8. **consumer_event** (9 rows)
- Consumer events tracking (survey, installation)
- Fields: EventType, Status, BeforeEventData, AfterEventData

### 9. **Gateways** (1,555 rows)
- Gateway device inventory
- Fields: SerialNumber, ModelNo, Latitude, Longitude

### 10. **InstallationPlans** (1,047 rows)
- Gateway installation plans
- Fields: GatewayId, PlannedGatewaySiteId, Status

## 🏗️ Database Structure Type
This appears to be a **Field Service Management / IoT Gateway Installation System** with:
- Project and work order management
- Team and user management
- Gateway installation planning and tracking
- Store/inventory management
- Consumer/meter management
- Event tracking and lifecycle management

## 🎯 Common Use Cases
1. Query projects and work orders
2. Track gateway installations
3. Monitor consumer events
4. Manage team assignments
5. View installation progress
6. Check store inventory

## 💡 Sample Queries You Can Run

```sql
-- Get all projects
SELECT proj_name, customer, proj_tags FROM "Projects";

-- Count work items by status
SELECT "Status", COUNT(*) FROM "WorkItems" GROUP BY "Status";

-- List all users
SELECT "Name", "Email", "UserType" FROM "Users";

-- Get planned gateway sites
SELECT "Area", "Status", COUNT(*) 
FROM "PlannedGatewaySites" 
GROUP BY "Area", "Status";

-- Consumer event summary
SELECT "EventType", "Status", COUNT(*) 
FROM consumer_event 
GROUP BY "EventType", "Status";
```

---

**MCP Database Server is fully configured and connected to this database!**
