sap.ui.define([], function () {
    "use strict";
    return {
        statusState: function (sStatus) {
            switch (sStatus) {
                case "Completed":
                case "REL":
                    return "Success";
                case "In Progress":
                case "CRTD":
                    return "Warning";
                case "Delayed":
                case "Error":
                    return "Error";
                default:
                    return "None";
            }
        },

        statusIcon: function (sStatus) {
            switch (sStatus) {
                case "Completed":
                case "REL":
                    return "sap-icon://sys-enter-2";
                case "In Progress":
                case "CRTD":
                    return "sap-icon://in-progress";
                case "Delayed":
                case "Error":
                    return "sap-icon://error";
                default:
                    return "sap-icon://information";
            }
        },
        
        priorityState: function(sPriority) {
            switch(sPriority) {
                case "High": return "Error";
                case "Medium": return "Warning";
                case "Low": return "Success";
                default: return "None";
            }
        }
    };
});
