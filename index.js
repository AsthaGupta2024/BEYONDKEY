require("dotenv").config();
const axios = require("axios");
const express = require("express");
const app = express();
const hsHelpers = require("./hshelper.js");
app.use(express.json());
const qs = require("qs");
const fs = require("fs");
const BASE_URI = process.env.BASE_URI;
const SOURCE_ACCESS_TOKEN = process.env.SOURCE_ACCESS_TOKEN;
const activities = require("./Activities.js");
const connectDB = require("./db"); // Adjust the path as necessary
const mongoose = require("mongoose");

// connectDB();

const logSchema = new mongoose.Schema({
  email: { type: String, required: false },
  message: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
});

const Log = mongoose.model("Log", logSchema);
// console.log("Log", Log);

// const leadSchema = new mongoose.Schema({
//   email: { type: String, required: false },
//   message: { type: String, required: true },
//   timestamp: { type: Date, default: Date.now },
// });

// const Lead = mongoose.model("Lead", leadSchema);
// console.log("Lead", Lead);

const fieldMap = {
  accountid: "accountid",
  accountidname: "accountidname",
  accountidyominame: "accountidyominame",
  address1_addressid: "address1_addressid",
  address1_addresstypecode: "address1_addresstypecode",
  address1_city: "city",
  address1_composite: "address1_composite",
  address1_country: "country",
  address1_county: "address1_county",
  address1_fax: "address1_fax",
  address1_latitude: "address1_latitude",
  address1_line1: "address",
  address1_line2: "address1_line2",
  address1_line3: "address1_line3",
  address1_longitude: "address1_longitude",
  address1_name: "address1_name",
  address1_postalcode: "zip",
  address1_postofficebox: "address1_postofficebox",
  address1_shippingmethodcode: "address1_shippingmethodcode",
  address1_stateorprovince: "state",
  address1_telephone1: "address1_telephone1",
  address1_telephone2: "address1_telephone2",
  address1_telephone3: "address1_telephone3",
  address1_upszone: "address1_upszone",
  address1_utcoffset: "address1_utcoffset",
  address2_addressid: "address2_addressid",
  address2_addresstypecode: "address2_addresstypecode",
  address2_city: "address2_city",
  address2_composite: "address2_composite",
  address2_country: "address2_country",
  address2_county: "address2_county",
  address2_fax: "address2_fax",
  address2_latitude: "address2_latitude",
  address2_line1: "address2_line1",
  address2_line2: "address2_line2",
  address2_line3: "address2_line3",
  address2_longitude: "address2_longitude",
  address2_name: "address2_name",
  address2_postalcode: "address2_postalcode",
  address2_postofficebox: "address2_postofficebox",
  address2_shippingmethodcode: "address2_shippingmethodcode",
  address2_stateorprovince: "address2_stateorprovince",
  address2_telephone1: "address2_telephone1",
  address2_telephone2: "address2_telephone2",
  address2_telephone3: "address2_telephone3",
  address2_upszone: "address2_upszone",
  address2_utcoffset: "address2_utcoffset",
  bks_doyouusemicrosoftclouds: "bks_doyouusemicrosoftclouds",
  bks_employeesize: "bks_employeesize",
  bks_numberofappointments: "bks_numberofappointments",
  bks_numberofappointments_date: "bks_numberofappointments_date",
  bks_numberofappointments_state: "bks_numberofappointments_state",
  bks_numberofcdemailssent: "bks_numberofcdemailssent",
  bks_numberofcdemailssent_date: "bks_numberofcdemailssent_date",
  bks_numberofcdemailssent_state: "bks_numberofcdemailssent_state",
  bks_numberofemails: "bks_numberofemails",
  bks_numberofemails_date: "bks_numberofemails_date",
  bks_numberofemails_state: "bks_numberofemails_state",
  bks_numberofinmails: "bks_numberofinmails",
  bks_numberofinmails_date: "bks_numberofinmails_date",
  bks_numberofinmails_state: "bks_numberofinmails_state",
  bks_numberofmessages: "bks_numberofmessages",
  bks_numberofmessages_date: "bks_numberofmessages_date",
  bks_numberofmessages_state: "bks_numberofmessages_state",
  bks_numberoftasks: "bks_numberoftasks",
  bks_numberoftasks_date: "bks_numberoftasks_date",
  bks_numberoftasks_state: "bks_numberoftasks_state",
  bks_ourfocusedofferings: "bks_ourfocusedofferings",
  bks_sqlcomments: "bks_sqlcomments",
  budgetamount: "budgetamount",
  budgetamount_base: "budgetamount_base",
  budgetstatus: "budgetstatus",
  businesscard: "businesscard",
  businesscardattributes: "businesscardattributes",
  campaignid: "campaignid",
  campaignidname: "campaignidname",
  cdi_age: "cdi_age",
  cdi_visitorkey: "cdi_visitorkey",
  confirminterest: "confirminterest",
  contactid: "contactid",
  contactidname: "contactidname",
  contactidyominame: "contactidyominame",
  createdby: "createdby",
  createdbyname: "createdbyname",
  createdbyyominame: "createdbyyominame",
  createdonbehalfby: "createdonbehalfby",
  createdonbehalfbyname: "createdonbehalfbyname",
  createdonbehalfbyyominame: "createdonbehalfbyyominame",
  customerid: "customerid",
  customeridname: "customeridname",
  customeridtype: "customeridtype",
  customeridyominame: "customeridyominame",
  decisionmaker: "decisionmaker",
  description: "description",
  dev_lastcommunicationdate: "dev_lastcommunicationdate",
  dev_lastfollowupdate: "dev_lastfollowupdate",
  dev_numberofcalls: "dev_numberofcalls",
  dev_numberofcalls_date: "dev_numberofcalls_date",
  dev_numberofcalls_state: "dev_numberofcalls_state",
  dev_numberoffollowup: "dev_numberoffollowup",
  dev_numberoffollowup_date: "dev_numberoffollowup_date",
  dev_numberoffollowup_state: "dev_numberoffollowup_state",
  emailaddress1: "email",
  emailaddress2: "emailaddress2",
  entityimage_timestamp: "entityimage_timestamp",
  entityimage_url: "entityimage_url",
  entityimageid: "entityimageid",
  estimatedamount: "estimatedamount",
  estimatedamount_base: "estimatedamount_base",
  estimatedclosedate: "estimatedclosedate",
  estimatedvalue: "estimatedvalue",
  evaluatefit: "evaluatefit",
  exchangerate: "exchangerate",
  fax: "fax",
  firstname: "firstname",
  followemail: "followemail",
  fullname: "fullname",
  importsequencenumber: "importsequencenumber",
  industrycode: "new_industrycode",
  initialcommunication: "initialcommunication",
  isautocreate: "isautocreate",
  isprivate: "isprivate",
  jobtitle: "jobtitle",
  lastname: "lastname",
  lastonholdtime: "lastonholdtime",
  lastusedincampaign: "lastusedincampaign",
  leadid: "leadid",
  leadqualitycode: "leadqualitycode",
  masterid: "masterid",
  masterleadidname: "masterleadidname",
  masterleadidyominame: "masterleadidyominame",
  merged: "merged",
  middlename: "middlename",
  mobilephone: "mobilephone",
  modifiedby: "modifiedby",
  modifiedbyname: "modifiedbyname",
  modifiedbyyominame: "modifiedbyyominame",
  modifiedonbehalfby: "modifiedonbehalfby",
  modifiedonbehalfbyname: "modifiedonbehalfbyname",
  modifiedonbehalfbyyominame: "modifiedonbehalfbyyominame",
  msevtmgt_originatingeventidname: "msevtmgt_originatingeventidname",
  mslead_offersource: "mslead_offersource",
  need: "need",
  new_bks_lead_source: "new_bks_lead_source",
  new_bks_lead_sourcename: "new_bks_lead_sourcename",
  new_bks_lead_sub_source: "new_bks_lead_sub_source",
  new_bks_lead_sub_sourcename: "new_bks_lead_sub_sourcename",
  new_budgetleadscore: "new_budgetleadscore",
  new_budgetsql: "new_budgetsql",
  new_businessunit: "new_businessunit",
  new_cityname: "new_cityname",
  new_companylinkedin: "new_companylinkedin",
  new_contact: "new_contact",
  new_contactname: "new_contactname",
  new_contactyominame: "new_contactyominame",
  new_country: "new_country",
  new_countryname: "new_countryname",
  new_createdfrompopup: "new_createdfrompopup",
  new_dateassigned: "new_dateassigned",
  new_demandgenreassigned: "new_demandgenreassigned",
  new_employeesize: "new_employeesize",
  new_geography: "new_geography",
  new_isassignedtosalesteam: "new_isassignedtosalesteam",
  new_ismqlcount: "new_ismqlcount",
  new_issqlcount: "new_issqlcount",
  new_leadid: "new_leadid",
  new_leadidname: "new_leadidname",
  new_leadismql: "new_leadismql",
  new_leadissql: "new_leadissql",
  new_leadscore: "new_leadscore",
  new_leadscore1: "new_leadscore1",
  new_leadscorecalculated: "new_leadscorecalculated",
  new_leadscoresql: "new_leadscoresql",
  new_leadsubsource: "new_leadsubsource",
  new_linkedinprofile: "new_linkedinprofile",
  new_mqlcategory: "new_mqlcategory",
  new_needleadscore: "new_needleadscore",
  new_needsql: "new_needsql",
  new_poc: "new_poc",
  new_pocleadscore: "new_pocleadscore",
  new_reassigneddate: "new_reassigneddate",
  new_requirement: "new_requirement",
  new_revenue: "new_revenue",
  new_rpc: "new_rpc",
  new_rpcleadscore: "new_rpcleadscore",
  new_size: "new_size",
  new_sizeleadscore: "new_sizeleadscore",
  new_sqlconversiondate: "new_sqlconversiondate",
  new_state: "new_state",
  new_statename: "new_statename",
  new_techstackleadscore: "new_techstackleadscore",
  new_techstackrelevancy: "new_techstackrelevancy",
  new_timeline: "new_timeline",
  new_timelineleadscore: "new_timelineleadscore",
  new_totalopportunity: "new_totalopportunity",
  new_totalopportunity_date: "new_totalopportunity_date",
  new_totalopportunity_state: "new_totalopportunity_state",
  numberofemployees: "numberofemployees",
  onholdtime: "onholdtime",
  originatingcaseid: "originatingcaseid",
  originatingcaseidname: "originatingcaseidname",
  overriddencreatedon: "overriddencreatedon",
  ownerid: "_ownerid_value",
  owneridname: "owneridname",
  owneridtype: "owneridtype",
  owneridyominame: "owneridyominame",
  owningbusinessunit: "owningbusinessunit",
  owningbusinessunitname: "owningbusinessunitname",
  owningteam: "owningteam",
  owninguser: "owninguser",
  pager: "pager",
  powf_mlemailoptin: "powf_mlemailoptin",
  powf_mlemailoptinname: "powf_mlemailoptinname",
  preferredcontactmethodcode: "preferredcontactmethodcode",
  prioritycode: "prioritycode",
  processid: "processid",
  purchaseprocess: "purchaseprocess",
  purchasetimeframe: "purchasetimeframe",
  qualificationcomments: "qualificationcomments",
  qualifyingopportunityid: "qualifyingopportunityid",
  qualifyingopportunityidname: "qualifyingopportunityidname",
  relatedobjectid: "relatedobjectid",
  relatedobjectidname: "relatedobjectidname",
  revenue_base: "revenue_base",
  salesstage: "salesstage",
  salesstagecode: "salesstagecode",
  salutation: "salutation",
  schedulefollowup_prospect: "schedulefollowup_prospect",
  schedulefollowup_qualify: "schedulefollowup_qualify",
  sic: "sic",
  slaid: "slaid",
  slainvokedid: "slainvokedid",
  slainvokedidname: "slainvokedidname",
  slaname: "slaname",
  stageid: "stageid",
  statuscode: "statuscode",
  subject: "subject",
  teamsfollowed: "teamsfollowed",
  telephone1: "phone",
  telephone2: "telephone2",
  telephone3: "telephone3",
  timespentbymeonemailandmeetings: "timespentbymeonemailandmeetings",
  timezoneruleversionnumber: "timezoneruleversionnumber",
  transactioncurrencyid: "transactioncurrencyid",
  transactioncurrencyidname: "transactioncurrencyidname",
  traversedpath: "traversedpath",
  utcconversiontimezonecode: "utcconversiontimezonecode",
  versionnumber: "versionnumber",
  websiteurl: "website",
  new_contactsource: "new_contactsource",
  createdon: "createdon",
  bks_designationlevel: "bks_designationlevel",
  bks_numberofcdemailssent: "bks_numberofcdemailssent",
};
const leadfieldMap = {
  accountid: "accountid",
  accountidname: "accountidname",
  accountidyominame: "accountidyominame",
  address1_addressid: "address1_addressid",
  address1_addresstypecode: "address1_addresstypecode",
  address1_city: "city",
  address1_composite: "address1_composite",
  address1_country: "country",
  address1_county: "address1_county",
  address1_fax: "address1_fax",
  address1_latitude: "address1_latitude",
  address1_line1: "address",
  address1_line2: "address1_line2",
  address1_line3: "address1_line3",
  address1_longitude: "address1_longitude",
  address1_name: "address1_name",
  address1_postalcode: "zip",
  address1_postofficebox: "address1_postofficebox",
  address1_shippingmethodcode: "address1_shippingmethodcode",
  address1_stateorprovince: "state",
  address1_telephone1: "address1_telephone1",
  address1_telephone2: "address1_telephone2",
  address1_telephone3: "address1_telephone3",
  address1_upszone: "address1_upszone",
  address1_utcoffset: "address1_utcoffset",
  address2_addressid: "address2_addressid",
  address2_addresstypecode: "address2_addresstypecode",
  address2_city: "address2_city",
  address2_composite: "address2_composite",
  address2_country: "address2_country",
  address2_county: "address2_county",
  address2_fax: "address2_fax",
  address2_latitude: "address2_latitude",
  address2_line1: "address2_line1",
  address2_line2: "address2_line2",
  address2_line3: "address2_line3",
  address2_longitude: "address2_longitude",
  address2_name: "address2_name",
  address2_postalcode: "address2_postalcode",
  address2_postofficebox: "address2_postofficebox",
  address2_shippingmethodcode: "address2_shippingmethodcode",
  address2_stateorprovince: "address2_stateorprovince",
  address2_telephone1: "address2_telephone1",
  address2_telephone2: "address2_telephone2",
  address2_telephone3: "address2_telephone3",
  address2_upszone: "address2_upszone",
  address2_utcoffset: "address2_utcoffset",
  bks_doyouusemicrosoftclouds: "bks_doyouusemicrosoftclouds",
  bks_employeesize: "bks_employeesize",
  bks_numberofappointments: "bks_numberofappointments",
  bks_numberofappointments_date: "bks_numberofappointments_date",
  bks_numberofappointments_state: "bks_numberofappointments_state",
  bks_numberofcdemailssent: "bks_numberofcdemailssent",
  bks_numberofcdemailssent_date: "bks_numberofcdemailssent_date",
  bks_numberofcdemailssent_state: "bks_numberofcdemailssent_state",
  bks_numberofemails: "bks_numberofemails",
  bks_numberofemails_date: "bks_numberofemails_date",
  bks_numberofemails_state: "bks_numberofemails_state",
  bks_numberofinmails: "bks_numberofinmails",
  bks_numberofinmails_date: "bks_numberofinmails_date",
  bks_numberofinmails_state: "bks_numberofinmails_state",
  bks_numberofmessages: "bks_numberofmessages",
  bks_numberofmessages_date: "bks_numberofmessages_date",
  bks_numberofmessages_state: "bks_numberofmessages_state",
  bks_numberoftasks: "bks_numberoftasks",
  bks_numberoftasks_date: "bks_numberoftasks_date",
  bks_numberoftasks_state: "bks_numberoftasks_state",
  bks_ourfocusedofferings: "bks_ourfocusedofferings",
  bks_sqlcomments: "bks_sqlcomments",
  budgetamount: "budgetamount",
  budgetamount_base: "budgetamount_base",
  budgetstatus: "budgetstatus",
  businesscard: "businesscard",
  businesscardattributes: "businesscardattributes",
  campaignid: "campaignid",
  campaignidname: "campaignidname",
  cdi_age: "cdi_age",
  cdi_visitorkey: "cdi_visitorkey",
  confirminterest: "confirminterest",
  contactid: "contactid",
  contactidname: "contactidname",
  contactidyominame: "contactidyominame",
  createdby: "createdby",
  createdbyname: "createdbyname",
  createdbyyominame: "createdbyyominame",
  createdon: "createdon",
  createdonbehalfby: "createdonbehalfby",
  createdonbehalfbyname: "createdonbehalfbyname",
  createdonbehalfbyyominame: "createdonbehalfbyyominame",
  customerid: "customerid",
  customeridname: "customeridname",
  customeridtype: "customeridtype",
  customeridyominame: "customeridyominame",
  decisionmaker: "decisionmaker",
  description: "description",
  dev_lastcommunicationdate: "dev_lastcommunicationdate",
  dev_lastfollowupdate: "dev_lastfollowupdate",
  dev_numberofcalls: "dev_numberofcalls",
  dev_numberofcalls_date: "dev_numberofcalls_date",
  dev_numberofcalls_state: "dev_numberofcalls_state",
  dev_numberoffollowup: "dev_numberoffollowup",
  dev_numberoffollowup_date: "dev_numberoffollowup_date",
  dev_numberoffollowup_state: "dev_numberoffollowup_state",
  emailaddress1: "email",
  emailaddress2: "emailaddress2",
  entityimage_timestamp: "entityimage_timestamp",
  entityimage_url: "entityimage_url",
  entityimageid: "entityimageid",
  estimatedamount: "estimatedamount",
  estimatedamount_base: "estimatedamount_base",
  estimatedclosedate: "estimatedclosedate",
  estimatedvalue: "estimatedvalue",
  evaluatefit: "evaluatefit",
  exchangerate: "exchangerate",
  fax: "fax",
  firstname: "firstname",
  followemail: "followemail",
  fullname: "fullname",
  importsequencenumber: "importsequencenumber",
  industrycode: "industrycode",
  initialcommunication: "initialcommunication",
  isautocreate: "isautocreate",
  isprivate: "isprivate",
  jobtitle: "jobtitle",
  lastname: "lastname",
  lastonholdtime: "lastonholdtime",
  lastusedincampaign: "lastusedincampaign",
  leadid: "leadid",
  leadqualitycode: "leadqualitycode",
  masterid: "masterid",
  masterleadidname: "masterleadidname",
  masterleadidyominame: "masterleadidyominame",
  merged: "merged",
  middlename: "middlename",
  mobilephone: "mobilephone",
  modifiedby: "modifiedby",
  modifiedbyname: "modifiedbyname",
  modifiedbyyominame: "modifiedbyyominame",
  modifiedonbehalfby: "modifiedonbehalfby",
  modifiedonbehalfbyname: "modifiedonbehalfbyname",
  modifiedonbehalfbyyominame: "modifiedonbehalfbyyominame",
  msevtmgt_originatingeventidname: "msevtmgt_originatingeventidname",
  mslead_offersource: "mslead_offersource",
  need: "need",
  new_bks_lead_source: "new_bks_lead_source",
  new_bks_lead_sourcename: "new_bks_lead_sourcename",
  new_bks_lead_sub_source: "new_bks_lead_sub_source",
  new_bks_lead_sub_sourcename: "new_bks_lead_sub_sourcename",
  new_budgetleadscore: "new_budgetleadscore",
  new_budgetsql: "new_budgetsql",
  new_businessunit: "new_businessunit",
  new_cityname: "new_cityname",
  new_companylinkedin: "new_companylinkedin",
  new_contact: "new_contact",
  new_contactname: "new_contactname",
  new_contactyominame: "new_contactyominame",
  new_country: "new_country",
  new_countryname: "new_countryname",
  new_createdfrompopup: "new_createdfrompopup",
  new_dateassigned: "new_dateassigned",
  new_demandgenreassigned: "new_demandgenreassigned",
  new_employeesize: "new_employeesize",
  new_geography: "new_geography",
  new_isassignedtosalesteam: "new_isassignedtosalesteam",
  new_ismqlcount: "new_ismqlcount",
  new_issqlcount: "new_issqlcount",
  new_leadid: "new_leadid",
  new_leadidname: "new_leadidname",
  new_leadismql: "new_leadismql",
  new_leadissql: "new_leadissql",
  new_leadscore: "new_leadscore",
  new_leadscore1: "new_leadscore1",
  new_leadscorecalculated: "new_leadscorecalculated",
  new_leadscoresql: "new_leadscoresql",
  new_leadsubsource: "new_leadsubsource",
  new_linkedinprofile: "new_linkedinprofile",
  new_mqlcategory: "new_mqlcategory",
  new_needleadscore: "new_needleadscore",
  new_needsql: "new_needsql",
  new_poc: "new_poc",
  new_pocleadscore: "new_pocleadscore",
  new_reassigneddate: "new_reassigneddate",
  new_requirement: "new_requirement",
  new_revenue: "revenue",
  new_rpc: "new_rpc",
  new_rpcleadscore: "new_rpcleadscore",
  new_size: "new_size",
  new_sizeleadscore: "new_sizeleadscore",
  new_sqlconversiondate: "new_sqlconversiondate",
  new_state: "new_state",
  new_statename: "new_statename",
  new_techstackleadscore: "new_techstackleadscore",
  new_techstackrelevancy: "new_techstackrelevancy",
  new_timeline: "new_timeline",
  new_timelineleadscore: "new_timelineleadscore",
  new_totalopportunity: "new_totalopportunity",
  new_totalopportunity_date: "new_totalopportunity_date",
  new_totalopportunity_state: "new_totalopportunity_state",
  numberofemployees: "numberofemployees",
  onholdtime: "onholdtime",
  originatingcaseid: "originatingcaseid",
  originatingcaseidname: "originatingcaseidname",
  overriddencreatedon: "overriddencreatedon",
  ownerid: "ownerid",
  owneridname: "owneridname",
  owneridtype: "owneridtype",
  owneridyominame: "owneridyominame",
  owningbusinessunit: "owningbusinessunit",
  owningbusinessunitname: "owningbusinessunitname",
  owningteam: "owningteam",
  owninguser: "owninguser",
  pager: "pager",
  powf_mlemailoptin: "powf_mlemailoptin",
  powf_mlemailoptinname: "powf_mlemailoptinname",
  preferredcontactmethodcode: "preferredcontactmethodcode",
  prioritycode: "prioritycode",
  processid: "processid",
  purchaseprocess: "purchaseprocess",
  purchasetimeframe: "purchasetimeframe",
  qualificationcomments: "qualificationcomments",
  qualifyingopportunityid: "qualifyingopportunityid",
  qualifyingopportunityidname: "qualifyingopportunityidname",
  relatedobjectid: "relatedobjectid",
  relatedobjectidname: "relatedobjectidname",
  revenue_base: "revenue_base",
  salesstage: "salesstage",
  salesstagecode: "salesstagecode",
  salutation: "salutation",
  schedulefollowup_prospect: "schedulefollowup_prospect",
  schedulefollowup_qualify: "schedulefollowup_qualify",
  sic: "sic",
  slaid: "slaid",
  slainvokedid: "slainvokedid",
  slainvokedidname: "slainvokedidname",
  slaname: "slaname",
  stageid: "stageid",
  statuscode: "statuscode",
  subject: "subject",
  teamsfollowed: "teamsfollowed",
  telephone1: "phone",
  telephone2: "telephone2",
  telephone3: "telephone3",
  timespentbymeonemailandmeetings: "timespentbymeonemailandmeetings",
  timezoneruleversionnumber: "timezoneruleversionnumber",
  transactioncurrencyid: "transactioncurrencyid",
  transactioncurrencyidname: "transactioncurrencyidname",
  traversedpath: "traversedpath",
  utcconversiontimezonecode: "utcconversiontimezonecode",
  versionnumber: "versionnumber",
  websiteurl: "website",
  companyname: "companyname",
  bks_lastactivitydate: "notes_last_updated",
};
const lookupFieldValueMap = {
  accountid: "name",
  bkey_casejobtitle: "bkey_name",
  bks_contact_eventregistrantsourceid: "bks_name",
  createdby: "yomifullname",
  createdonbehalfby: "fullname",
  masterid: "yomifullname",
  modifiedby: "yomifullname",
  modifiedonbehalfby: "yomifullname",
  msa_managingpartnerid: "name",
  new_city: "new_city",
  new_country: "new_name",
  new_state: "new_name",
  originatingleadid: "yomifullname",
  owningbusinessunit: "name",
  owninguser: "yomifullname",
};
const defaultPropertyMappings = {
  firstname: "firstname",
  lastname: "lastname",
  emailaddress1: "email",
  telephone1: "phone",
  mobilephone: "mobilephone",
  fax: "fax",
  jobtitle: "jobtitle",
  company: "company",
  websiteurl: "website",
  address1_line1: "address",
  address1_city: "city",
  address1_stateorprovince: "state",
  address1_postalcode: "zip",
  address1_country: "country",
  birthdate: "birthdate",
  annualincome: "annualrevenue",
  gendercode: "gender",
  leadsourcecode: "leadsourcecode",
  // "customertypecode": "hs_lead_status",
  familystatuscode: "marital_status",
  educationcode: "education",
  donotsendmm: "hs_do_not_email",
  marketingonly: "hs_do_not_email",
  assistantname: "assistant",
  assistantphone: "assistant_phone",
  spousesname: "spouse_name",
  nickname: "nickname",
  suffix: "suffix",
  salutation: "salutation",
  middlename: "middle_name",
  department: "department",
  description: "description",
  // "modifiedon": "hs_lastmodifieddate",
  leadid: "new_leadid",
  _ownerid_value: "ownerid",
};
async function getDynamicsAccessToken() {
  const url =
    "https://login.microsoftonline.com/2956020b-89d7-495b-bbc4-1ceac9034674/oauth2/v2.0/token";

  const data = qs.stringify({
    grant_type: "client_credentials",
    client_id: process.env.DYNAMICS_CLIENT_ID,
    client_secret: process.env.DYNAMICS_CLIENT_SECRET,
    scope: "https://beyondkey.api.crm5.dynamics.com/.default",
    resource_url: "https://beyondkey.api.crm5.dynamics.com",
  });
  try {
    const response = await axios.post(url, data, {
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Cookie: "fpc=AqgwoCmLj7BClVu1g5YQ4Kdn65q3AQAAANJzFeAOAAAA",
      },
    });
    // console.log("response", response);
    const { access_token, expires_in } = response.data;

    console.log("Microsoft Dynamics access token retrieved successfully");
    return {
      accessToken: access_token,
      expiresIn: expires_in,
    };
  } catch (error) {
    console.error(
      "Error fetching Dynamics access token:",
      error.response?.data || error.message
    );
    throw new Error("Failed to get Dynamics access token");
  }
}

async function refreshAccessToken() {
  const url =
    "https://login.microsoftonline.com/2956020b-89d7-495b-bbc4-1ceac9034674/oauth2/v2.0/token";
  if (!refreshToken) {
    throw new Error("Missing refresh token. Cannot refresh access token.");
  }

  const data = qs.stringify({
    grant_type: "client_credentials",
    client_id: process.env.DYNAMICS_CLIENT_ID,
    client_secret: process.env.DYNAMICS_CLIENT_SECRET,
    scope: "https://beyondkey.api.crm5.dynamics.com/.default",
    resource_url: "https://beyondkey.api.crm5.dynamics.com",
  });

  try {
    const response = await axios.post(url, data, {
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
    });

    const { accessToken, expires_in } = response.data;
    currentAccessToken = accessToken;
    tokenExpiryTime = Date.now() + (expires_in - 60) * 1000;

    console.log(
      "Refreshed Msdynamic accessToken. Expires in:",
      expires_in,
      "seconds"
    );

    if (refreshTimeout) clearTimeout(refreshTimeout);
    refreshTimeout = setTimeout(refreshAccessToken, (expires_in - 60) * 1000);

    return accessToken;
  } catch (error) {
    console.error(
      "Error auto-refreshing access token:",
      error.response?.data || error.message
    );
    throw new Error("Access token refresh failed."); // Do not return null
  }
}

// 1. Fetch Msdynamic field map
async function fetchDynamicsFieldMap(accessToken, objectName) {
  const url = `https://beyondkey.api.crm5.dynamics.com/api/data/v9.2/EntityDefinitions(LogicalName='${objectName}')/Attributes?$select=LogicalName`;

  const map = {};
  const res = await axios.get(url, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: "application/json",
      "OData-Version": "4.0",
      "OData-MaxVersion": "4.0",
    },
  });

  const fields = res.data.value || [];
  // console.log(`Total Dynamics fields: ${fields.length}`);

  fields.forEach((f) => {
    const logicalName = f.LogicalName;
    if (logicalName) {
      map[logicalName] = logicalName;
    }
  });

  return map;
}
// 2. Fetch HubSpot field map
async function fetchHubSpotFieldMap(objecttype) {
  const url = `https://api.hubapi.com/crm/v3/properties/${objecttype}`;
  const map = {};
  const res = await axios.get(url, {
    headers: {
      Authorization: `Bearer ${SOURCE_ACCESS_TOKEN}`,
    },
  });

  // console.log(`HubSpot Properties for ${objecttype}:`);
  res.data.results.forEach((f) => {
    const isDefault = f.createdUserId === null; // default fields don't have createdUserId
    const tag = isDefault ? "🟢 Default" : "🔵 Custom";
    // console.log(`${tag} ➜ ${f.name} (${f.label})`);

    // Store only internal names
    map[f.name] = f.name;
  });

  return map;
}

async function buildFieldMap(accessToken) {
  const msdynamicFields = await fetchDynamicsFieldMap(accessToken, "lead");
  // console.log("msdynamicFields", msdynamicFields);
  const hubspotFields = await fetchHubSpotFieldMap("contacts");

  const dynamicMap = {};
  const unmatchedFields = [];

  for (const [msdynamicApiName] of Object.entries(msdynamicFields)) {
    if (hubspotFields[msdynamicApiName]) {
      dynamicMap[msdynamicApiName] = hubspotFields[msdynamicApiName];
      console.log(
        ` Mapping ${msdynamicApiName} ➜ ${hubspotFields[msdynamicApiName]}`
      );
    } else if (defaultPropertyMappings[msdynamicApiName]) {
      const hubspotField = defaultPropertyMappings[msdynamicApiName];
      if (hubspotFields[hubspotField]) {
        dynamicMap[msdynamicApiName] = hubspotField;
        // console.log(` Default Map: ${msdynamicApiName} ➜ ${hubspotField}`);
      } else {
        unmatchedFields.push({
          label: msdynamicApiName,
          apiName: msdynamicApiName,
        });
      }
    } else {
      unmatchedFields.push({
        label: msdynamicApiName,
        apiName: msdynamicApiName,
      });
    }
  }

  if (unmatchedFields.length > 0) {
    console.log("\n Unmatched Msdynamic Fields (not found in HubSpot):");
    unmatchedFields.forEach((field) => {
      console.log(` ${field.apiName} (label: ${field.label})`);
    });
  }

  return dynamicMap;
}

//contact endpoint
app.get("/msdynamics/contacts", async (req, res) => {
  // const contactId = "5f88d434-af59-ec11-8f8f-000d3a07ba73";
  // const contactId = "ad7a76a9-56c3-ed11-83fd-000d3a07e710";
  const contactId = "20cfb9ba-5653-ec11-8f8e-000d3ac7e9d3";
  let tokenObj = await getDynamicsAccessToken();
  let accessToken = tokenObj.accessToken;

  const pageSize = 2;
  const preferHeader = `odata.maxpagesize=${pageSize}`;

  try {
    // const fieldMap = await buildFieldMap(accessToken);
    console.log("fieldMap--------------------->>", fieldMap);
    // let nextLink = contactId
    //   ? `${BASE_URI}/api/data/v9.2/contacts(${contactId})?`
    //   : `${BASE_URI}/api/data/v9.2/contacts?$filter=bkey_casejobtitle ne null and bks_contact_eventregistrantsourceid ne null and createdby ne null and createdonbehalfby ne null and masterid ne null and modifiedby ne null and modifiedonbehalfby ne null and msa_managingpartnerid ne null and new_city ne null and new_country ne null and new_state ne null and originatingleadid ne null and owningbusinessunit ne null and owninguser ne null&$expand=bkey_casejobtitle($select=bkey_name),bks_contact_eventregistrantsourceid($select=bks_name),createdby($select=yomifullname),createdonbehalfby($select=fullname),masterid($select=yomifullname),modifiedby($select=yomifullname),modifiedonbehalfby($select=yomifullname),msa_managingpartnerid($select=name),new_city($select=new_name),new_country($select=new_name),new_state($select=new_name),originatingleadid($select=yomifullname),owningbusinessunit($select=name),owninguser($select=yomifullname)`
         
      let nextLink = contactId
        ? `${BASE_URI}/api/data/v9.2/contacts(${contactId})`
        : `${BASE_URI}/api/data/v9.2/contacts?
        $expand=
    accountid($select=name),
    bkey_casejobtitle($select=bkey_name),
    bks_contact_eventregistrantsourceid($select=bkey_name),
    createdby($select=yomifullname),
    createdonbehalfby($select=fullname),
    masterid($select=yomifullname),
    modifiedby($select=yomifullname),
    modifiedonbehalfby($select=yomifullname),
    msa_managingpartnerid($select=name),
    new_city($select=new_name),
    new_country($select=new_name),
    new_state($select=new_name),
    originatingleadid($select=yomifullname),
    owningbusinessunit($select=name),
    owninguser($select=yomifullname)`.replace(/\s+/g, "");
    let totalFetched = 0;
    let batchCount = 0;

    while (nextLink) {
      const contactRes = await axios.get(nextLink, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          Accept: "application/json",
          "OData-Version": "4.0",
          "OData-MaxVersion": "4.0",
          Prefer: preferHeader,
        },
      });
      // console.log("contactRes",contactRes);
      let contacts = [];

      if (contactId) {
        contacts = [contactRes.data];
      } else {
        contacts = contactRes.data.value || [];
        nextLink = contactRes.data["@odata.nextLink"] || null;
      }
      console.log("contactRes.data", contactRes.data);
      totalFetched += contacts.length;
      batchCount++;

      console.log(
        `📥 Fetched ${contacts.length} record(s) in batch ${batchCount} (Total: ${totalFetched})`
      );

      await syncContactsToHubSpot(contacts, fieldMap, accessToken, batchCount);

      if (contactId) break;
    }

    res.status(200).json({ message: `Fetched ${totalFetched} contacts.` });
  } catch (error) {
    const errData = error.response?.data;

    console.error("❌ Error during contact sync:", errData || error.message);

    if (errData?.code === "INVALID_TOKEN") {
      return res
        .status(401)
        .json({ message: "Token refreshed. Please retry." });
    }

    if (
      errData?.code === "RATE_LIMIT_EXCEEDED" ||
      errData?.message?.toLowerCase().includes("rate limit") ||
      errData?.code === "TOO_MANY_REQUESTS"
    ) {
      return res
        .status(429)
        .json({ error: "Rate limit hit. Try again later." });
    }

    res.status(500).json({
      error: "Failed to sync contacts.",
      details: errData || error.message,
    });
  }
});

async function syncContactsToHubSpot(array, fieldMap, accessToken, batchCount) {
  if (!Array.isArray(array) || array.length === 0) {
    console.log("⚠️ No contacts to sync.");
    return;
  }

  console.log(
    `📦 Processing batch #${batchCount} with ${array.length} contacts...`
  );

  const batchPayload = {
    inputs: array
      .filter(
        (contact) =>
          contact.emailaddress1 && contact.emailaddress1.trim() !== ""
      )
      .map((contact) => {
        const properties = {};
        for (const [msKey, hsKey] of Object.entries(fieldMap)) {
          const value = contact[msKey];

          if (typeof value === "object" && value !== null) {
            // Check if this msKey is in lookupFieldValueMap
            const lookupField = lookupFieldValueMap[msKey];
            if (lookupField && value[lookupField]) {
              const lookupKey = `${msKey}name`;
              console.log("lookupKey", lookupKey);
              properties[lookupKey] = value[lookupField];
              console.log("properties[lookupKey]", properties[lookupKey]);
            } else {
              // Property is missing or empty — skip
              continue;
            }
          } else if (value !== undefined && value !== null && value !== "") {
            properties[hsKey] = value;
          }
        }
        properties["source_type"] = "contact"; // or "lead", depending on logic
        properties["ownerid"] = contact._ownerid_value;
        properties["jobtitle"] = contact._bkey_casejobtitle_value;
        properties["bks_contact_eventregistrantsourceid"]=contact._bks_contact_eventregistrantsourceid_value;
        
        return {
          properties,
          id: contact.contactid,
        };
      }),
  };

  console.log(
    `🛠️ Batch #${batchCount} mapped payload:`,
    JSON.stringify(batchPayload, null, 2)
  );

  try {
    const response = await axios.post(
      "https://api.hubapi.com/crm/v3/objects/contacts/batch/create",
      batchPayload,
      {
        headers: {
          Authorization: `Bearer ${SOURCE_ACCESS_TOKEN}`,
          "Content-Type": "application/json",
        },
      }
    );

    console.log(`✅ Batch #${batchCount} uploaded. Status: ${response.status}`);
    const createdContacts = response.data?.results || [];
    console.log(
      `📦 HubSpot created ${createdContacts.length} contacts in batch #${batchCount}.`
    );
  } catch (error) {
    console.error(
      `❌ Error in batch #${batchCount}:`,
      error.response?.data || error.message
    );
  }

  console.log(`🎉 Batch #${batchCount} complete.`);
}

app.get("/msdynamics/emails", async (req, res) => {
  const entityType = req.query.type === "lead" ? "leads" : "contacts";
  // const recordId = "2ca3a2cf-3a4d-ec11-8f8e-000d3ac79e6d";
  const recordId = "5f88d434-af59-ec11-8f8f-000d3a07ba73";
  let tokenObj = await getDynamicsAccessToken();
  let accessToken = tokenObj.accessToken;

  const pageSize = 2;
  const preferHeader = `odata.maxpagesize=${pageSize}`;

  try {
    // const fieldMap = await buildFieldMap(accessToken);
    let nextLink = recordId
      ? `${BASE_URI}/api/data/v9.2/${entityType}(${recordId})`
      : `${BASE_URI}/api/data/v9.2/${entityType}`;

    let totalFetched = 0;

    while (nextLink) {
      const contactRes = await axios.get(nextLink, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          Accept: "application/json",
          "OData-Version": "4.0",
          "OData-MaxVersion": "4.0",
          Prefer: preferHeader,
        },
      });

      let contacts = [];

      if (recordId) {
        // If specific contact fetched, it's a single object
        contacts = [contactRes.data];
      } else {
        contacts = contactRes.data.value || [];
        nextLink = contactRes.data["@odata.nextLink"] || null;
      }

      totalFetched += contacts.length;
      console.log(
        `📥 Fetched ${contacts.length} record(s) (Total: ${totalFetched})`
      );

      for (const contact of contacts) {
        const email = contact.emailaddress1;
        console.log("email", email);
        if (!email) {
          console.warn(
            `⚠️ Skipping ${contact.fullname || "unknown"} - No email found.`
          );
          continue;
        }

        const hubSpotId = await hsHelpers.searchContactInHubSpot(email);
        console.log("📦 HubSpot ID:", hubSpotId);
        if (!hubSpotId) {
          console.warn(`⚠️ Skipping ${email} - HubSpot ID not found.`);
          continue;
        }

        console.log(`✉️ Syncing emails for ${email}`);
        await activities.processEmails(contact, accessToken, hubSpotId);
      }

      if (recordId) break; // Stop after one contact if specific ID is provided
    }

    res.status(200).json({ message: `Fetched ${totalFetched} contact(s).` });
  } catch (error) {
    const errData = error.response?.data;

    await Log.create({
      email: "",
      status: "error",
      message: errData?.message || error.message,
    });

    if (errData?.code === "INVALID_TOKEN") {
      console.warn("Access token invalid. Refreshing...");
      accessToken = await refreshAccessToken();
      return res
        .status(401)
        .json({ message: "Token refreshed. Please retry." });
    }

    if (
      errData?.code === "RATE_LIMIT_EXCEEDED" ||
      errData?.message?.toLowerCase().includes("rate limit") ||
      errData?.code === "TOO_MANY_REQUESTS"
    ) {
      console.error("⏳ Rate limit hit. Stopping sync.");
      return res
        .status(429)
        .json({ error: "Rate limit hit. Try again later." });
    }

    console.error("❌ Unhandled error during sync:", errData || error.message);
    res.status(500).json({
      error: "Failed to sync contacts.",
      details: errData || error.message,
    });
  }
});

app.get("/msdynamics/leads", async (req, res) => {
  const leadId = "3cab6991-9f0d-ef11-9f89-000d3a08a2b2";
  // const leadId = "";
  let tokenObj = await getDynamicsAccessToken();
  let accessToken = tokenObj.accessToken;

  const pageSize = 2;
  const preferHeader = `odata.maxpagesize=${pageSize}`;

  try {
    // const leadfieldMap = await buildFieldMap(accessToken, "leads"); // optionally use a separate map for leads
    console.log("lead mapping===========", leadfieldMap);
    let nextLink = leadId
      ? `${BASE_URI}/api/data/v9.2/leads(${leadId})`
      : `${BASE_URI}/api/data/v9.2/leads`;

    let totalFetched = 0;
    let batchCount = 0;

    while (nextLink) {
      const leadRes = await axios.get(nextLink, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          Accept: "application/json",
          "OData-Version": "4.0",
          "OData-MaxVersion": "4.0",
          Prefer: preferHeader,
        },
      });

      let leads = [];

      if (leadId) {
        leads = [leadRes.data];
      } else {
        leads = leadRes.data.value || [];
        nextLink = leadRes.data["@odata.nextLink"] || null;
      }
      console.log("leadRes.data", leadRes.data);
      totalFetched += leads.length;
      batchCount++;

      console.log(
        `📥 Fetched ${leads.length} lead(s) in batch ${batchCount} (Total: ${totalFetched})`
      );

      await syncLeadsToHubSpot(leads, leadfieldMap, accessToken, batchCount);

      if (leadId) break;
    }

    res.status(200).json({ message: `Fetched ${totalFetched} leads.` });
  } catch (error) {
    const errData = error.response?.data;

    console.error("❌ Error during lead sync:", errData || error.message);

    if (errData?.code === "INVALID_TOKEN") {
      return res
        .status(401)
        .json({ message: "Token refreshed. Please retry." });
    }

    if (
      errData?.code === "RATE_LIMIT_EXCEEDED" ||
      errData?.message?.toLowerCase().includes("rate limit") ||
      errData?.code === "TOO_MANY_REQUESTS"
    ) {
      return res
        .status(429)
        .json({ error: "Rate limit hit. Try again later." });
    }

    res.status(500).json({
      error: "Failed to sync leads.",
      details: errData || error.message,
    });
  }
});

async function syncLeadsToHubSpot(array, leadfieldMap, hubspotAccessToken) {
  if (!Array.isArray(array) || array.length === 0) {
    console.log("⚠️ No leads to sync.");
    return;
  }

  console.log(`📦 Processing batch of ${array.length} leads...`);

  const batchPayload = {
    inputs: array
      .filter((lead) => lead.emailaddress1 && lead.emailaddress1.trim() !== "")
      .map((lead) => {
        const properties = {};
        for (const [msdynamicKey, hubspotKey] of Object.entries(leadfieldMap)) {
          const value = lead[msdynamicKey];
          if (value !== undefined && value !== null && value !== "") {
            properties[hubspotKey] = value;
          }
        }
        properties["source_type"] = "lead";
        return { properties };
      }),
  };

  console.log(
    "🛠️ Mapped lead batch payload:",
    JSON.stringify(batchPayload, null, 2)
  );

  try {
    const response = await axios.post(
      "https://api.hubapi.com/crm/v3/objects/contacts/batch/create", // You can replace 'contacts' with your custom object type if needed (e.g., 'crm/v3/objects/leads')
      batchPayload,
      {
        headers: {
          Authorization: `Bearer ${SOURCE_ACCESS_TOKEN}`,
          "Content-Type": "application/json",
        },
      }
    );

    console.log(
      `✅ Lead batch uploaded successfully. Status: ${response.status}`
    );
  } catch (error) {
    console.error(
      "❌ Error uploading lead batch to HubSpot:",
      error.response?.data || error.message
    );
  }

  console.log("🎉 Lead sync complete.");
}

const PORT = 8080;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
