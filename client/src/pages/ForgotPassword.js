import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Mail, AlertCircle, CheckCircle, ArrowLeft } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';

const ForgotPassword = () => {
  const [isEmailSent, setIsEmailSent] = useState(false);
  const { forgotPassword } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm();

  const onSubmit = async (data) => {
    const result = await forgotPassword(data.email);
    if (result.success) {
      setIsEmailSent(true);
    }
  };

  if (isEmailSent) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 py-4 px-4 sm:px-6 lg:px-8">
        <div className="max-w-xs w-full space-y-3 bg-white rounded-lg shadow-xl border-2 border-primary-200 p-3">
          <div className="text-center">
            <div className="mx-auto h-12 w-12 bg-green-100 rounded-full flex items-center justify-center mb-3">
              <CheckCircle className="h-6 w-6 text-green-600" />
            </div>
            <h2 className="text-base font-bold text-gray-900 mb-2">
              Email envoyé !
            </h2>
            <p className="text-xs text-gray-600 mb-4">
              Nous avons envoyé un lien de réinitialisation à votre adresse email. 
              Vérifiez votre boîte de réception et suivez les instructions.
            </p>
            <div className="space-y-2">
              <Link
                to="/login"
                className="w-full flex justify-center items-center py-1 px-2 border border-transparent rounded-md text-xs font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-colors duration-200"
              >
                <ArrowLeft className="h-3 w-3 mr-1" />
                Retour à la connexion
              </Link>
              <button
                onClick={() => setIsEmailSent(false)}
                className="w-full flex justify-center py-1 px-2 border border-gray-300 rounded-md text-xs font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-colors duration-200"
              >
                Réessayer
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-4 px-4 sm:px-6 lg:px-8">
      <div className="max-w-xs w-full space-y-3 bg-white rounded-lg shadow-xl border-2 border-primary-200 p-3">
        <div>
          <div className="mx-auto h-6 w-6 bg-primary-600 rounded-md flex items-center justify-center">
            <span className="text-white font-bold text-xs">GD</span>
          </div>
          <h2 className="mt-2 text-center text-base font-bold text-gray-900">
            Mot de passe oublié ?
          </h2>
          <p className="mt-1 text-center text-xs text-gray-600">
            Entrez votre adresse email et nous vous enverrons un lien pour réinitialiser votre mot de passe.
          </p>
        </div>

        <form className="mt-2 space-y-2" onSubmit={handleSubmit(onSubmit)}>
          <div>
            <label htmlFor="email" className="label">
              Adresse email
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-2 flex items-center pointer-events-none">
                <Mail className="h-3 w-3 text-gray-400" />
              </div>
              <input
                {...register('email', {
                  required: 'L\'email est requis',
                  pattern: {
                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                    message: 'Adresse email invalide'
                  }
                })}
                type="email"
                autoComplete="email"
                className={`input pl-8 ${errors.email ? 'input-error' : ''}`}
                placeholder="votre@email.com"
              />
            </div>
            {errors.email && (
              <div className="mt-0.5 flex items-center text-xs text-danger-600">
                <AlertCircle className="h-3 w-3 mr-1" />
                {errors.email.message}
              </div>
            )}
          </div>

          <div>
            <button
              type="submit"
              disabled={isSubmitting}
              className="group relative w-full flex justify-center py-1 px-2 border border-transparent text-xs font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
            >
              {isSubmitting ? (
                <LoadingSpinner size="sm" className="text-white" />
              ) : (
                'Envoyer le lien de réinitialisation'
              )}
            </button>
          </div>

          <div className="mt-1">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300" />
              </div>
              <div className="relative flex justify-center text-xs">
                <span className="px-1 bg-white text-gray-500">
                  Vous vous souvenez de votre mot de passe ?
                </span>
              </div>
            </div>

            <div className="mt-1">
              <Link
                to="/login"
                className="w-full flex justify-center items-center py-0.5 px-2 border border-gray-300 rounded-md shadow-sm text-xs font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-colors duration-200"
              >
                <ArrowLeft className="h-3 w-3 mr-1" />
                Retour à la connexion
              </Link>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ForgotPassword;
