import React from "react";

const FormContainer = ({children}) => {

return(
    <main className="flex flex-1 items-center justify-center px-6 py-12 z-10">
        <div className="w-full max-w-md">
            <div className="bg-white rounded-2xl shadow-lg p-8 md:p-10">
                {children}
            </div>
        </div>
    </main>
    );
};

export default FormContainer;