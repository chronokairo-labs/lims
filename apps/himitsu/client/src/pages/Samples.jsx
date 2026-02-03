const Samples = () => {
    return (
        <div className="space-y-6">
            <div className="bg-white shadow-sm rounded-lg p-6">
                <h1 className="text-2xl font-bold text-gray-900 mb-4">Amostras</h1>
                <p className="text-gray-600">Gerenciamento de amostras e cadeia de custódia</p>

                <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div className="bg-blue-50 p-4 rounded-lg">
                        <h3 className="font-semibold text-blue-900">Total de Amostras</h3>
                        <p className="text-2xl font-bold text-blue-600">0</p>
                    </div>
                    <div className="bg-green-50 p-4 rounded-lg">
                        <h3 className="font-semibold text-green-900">Amostras Ativas</h3>
                        <p className="text-2xl font-bold text-green-600">0</p>
                    </div>
                    <div className="bg-yellow-50 p-4 rounded-lg">
                        <h3 className="font-semibold text-yellow-900">Em Análise</h3>
                        <p className="text-2xl font-bold text-yellow-600">0</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Samples;